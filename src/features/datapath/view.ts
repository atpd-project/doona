import type {HonkBpfCounterKey, HonkDatapathDiagnostics, HonkDatapathMap, HonkDatapathMapPressure, HonkDatapathOccupancyMode} from '../../api/model';
import {formatNumber, type Key, type Translator as LabelFn} from '../../i18n';
import {backendMessage, oneLine} from '../../i18n/backend';
import {localTime} from '../../i18n/format';
import type {KvItem} from '../../ui/ui';
import {comparableSample, counterRate, evaluateHealth, mapUtilizationPct, parseCounter, positiveCounterDelta, type HonkHealthKind} from './diagnostics';

export type DatapathEvent = {
  id: string;
  at: string;
  kind: HonkHealthKind;
  tone: 'ok' | 'warn' | 'err';
  label: string;
};

export type DatapathCounterRow = {
  id: HonkBpfCounterKey;
  label: string;
  total: string;
  delta: string | null;
  rate: string | null;
  hasDelta: boolean;
};

export type DatapathMapRow = {
  id: string;
  name: string;
  mapId: string;
  type: string;
  entries: string;
  mode: string;
  pressure: string;
  tone: 'ok' | 'warn' | 'err';
};

export type DatapathProgramRow = {
  id: string;
  name: string;
  type: string;
  mapCount: string;
  mapIds: string;
};

const healthLabels: Record<HonkHealthKind, Key> = {
  healthy: 'ov.v.healthy',
  waiting: 'dp.health.waiting',
  map_pressure: 'dp.health.mapPressure',
  admission_pressured: 'dp.health.admissionPressured',
  attachment_lost: 'dp.health.attachmentLost',
  degraded: 'ov.v.degraded',
  disabled: 'ov.v.disabled',
  unverified: 'ov.v.notVerified'
};

export const counterKeys: readonly HonkBpfCounterKey[] = [
  'udp_conn_overflow',
  'tcp_conn_overflow',
  'redirect_track_insert_failure',
  'routing_handoff_insert_failure',
  'socket_identity_capture_failure',
  'tcp_child_proof_storage_failure',
  'tcp_publisher_claim_failure',
  'new_flow_rate_limited',
  'udp_reverse_learning_suspended'
];

const counterLabels: Record<HonkBpfCounterKey, Key> = {
  udp_conn_overflow: 'dp.counter.udpConnOverflow',
  tcp_conn_overflow: 'dp.counter.tcpConnOverflow',
  redirect_track_insert_failure: 'dp.counter.redirectTrackInsertFailure',
  routing_handoff_insert_failure: 'dp.counter.routingHandoffInsertFailure',
  socket_identity_capture_failure: 'dp.counter.socketIdentityCaptureFailure',
  tcp_child_proof_storage_failure: 'dp.counter.tcpChildProofStorageFailure',
  tcp_publisher_claim_failure: 'dp.counter.tcpPublisherClaimFailure',
  new_flow_rate_limited: 'dp.counter.newFlowRateLimited',
  udp_reverse_learning_suspended: 'dp.counter.udpReverseLearningSuspended'
};

const pressureLabels: Record<HonkDatapathMapPressure, Key> = {
  normal: 'ov.v.healthy',
  warning: 'ui.warning',
  degraded: 'ov.v.degraded',
  unavailable: 'ui.unavailable'
};

const modeLabels: Record<HonkDatapathOccupancyMode, Key> = {
  percpu_gauge: 'dp.mode.percpuGauge',
  info_only: 'dp.mode.infoOnly',
  unavailable: 'ui.unavailable'
};

const stateLabels: Record<HonkDatapathDiagnostics['state'], Key> = {
  active: 'ov.v.active',
  degraded: 'ov.v.degraded',
  detached: 'ov.v.detached',
  disabled: 'ov.v.disabled',
  unknown: 'ov.v.unknown'
};

const kindLabels: Record<HonkDatapathDiagnostics['kind'], Key> = {
  ebpf: 'ov.v.ebpf',
  mock: 'ov.v.mock',
  unknown: 'ov.v.unknown'
};

export function healthLabel(kind: HonkHealthKind, t: LabelFn): string {
  return t(healthLabels[kind]);
}

function pressureTone(pressure: HonkDatapathMapPressure): 'ok' | 'warn' | 'err' {
  if (pressure === 'degraded') return 'err';
  if (pressure === 'warning' || pressure === 'unavailable') return 'warn';
  return 'ok';
}

function boolLabel(value: boolean | null, t: LabelFn): string {
  if (value === null) return t('ui.unknown');
  return value ? t('ui.yes') : t('ui.no');
}

function meterForMap(map: HonkDatapathMap, locale: string, t: LabelFn): KvItem | null {
  const pct = mapUtilizationPct(map);
  if (pct === null || map.entries === null) return null;
  const fraction = t('ui.fraction', {
    part: formatNumber(map.entries, locale),
    whole: formatNumber(map.max_entries, locale)
  });
  return {
    label: map.name,
    value: `${fraction} (${formatNumber(Math.round(pct), locale)}%)`,
    wide: true,
    meter: {value: pct, tone: pressureTone(map.pressure)}
  };
}

export function datapathView(
  snapshot: HonkDatapathDiagnostics,
  previous: HonkDatapathDiagnostics | undefined,
  events: DatapathEvent[],
  locale: string,
  t: LabelFn
) {
  const health = evaluateHealth(snapshot);
  const prev = comparableSample(snapshot, previous);
  const strip: KvItem[] = [
    [t('ui.time'), localTime(snapshot.observed_at, locale)],
    {
      label: t('ov.f.routing'),
      value: snapshot.routing_generation_id ?? '—',
      full: snapshot.routing_generation_id ?? undefined
    },
    [t('dp.admissionEnabled'), boolLabel(snapshot.admission_enabled, t)]
  ];

  const healthFacts: KvItem[] = [
    [t('ui.state'), t(stateLabels[snapshot.state])],
    [t('dp.admissionEnabled'), boolLabel(snapshot.admission_enabled, t)],
    [t('dp.admissionPressure'), boolLabel(snapshot.admission_pressure, t)],
    [t('dp.retireActive'), boolLabel(snapshot.retire_active, t)],
    {label: t('dp.recommendedAction'), value: t(health.actionKey), wide: true}
  ];

  const flagFacts: KvItem[] = [
    [t('ov.f.kind'), t(kindLabels[snapshot.kind])],
    [t('dp.vpnBypass'), boolLabel(snapshot.flags.vpn_gate, t)],
    ...(snapshot.flags.vpn_gate
      ? ([
          [t('dp.vpnBypassReady'), boolLabel(snapshot.flags.vpn_ready, t)],
          [t('dp.vpnBypassInterface'), snapshot.flags.vpn_interface ?? '—']
        ] as KvItem[])
      : []),
    [t('dp.rawFlags'), snapshot.flags.raw_flags === null ? '—' : `0x${snapshot.flags.raw_flags.toString(16)}`]
  ];

  const mapMeters = snapshot.maps.map(map => meterForMap(map, locale, t)).filter((item): item is KvItem => item !== null);

  const counterValues = snapshot.counters.available ? snapshot.counters.values : null;
  const prevValues = prev?.counters.available ? prev.counters.values : null;
  const counterRows: DatapathCounterRow[] = counterValues
    ? counterKeys.map(key => {
        const current = parseCounter(counterValues[key]) ?? 0n;
        const previousValue = prevValues ? (parseCounter(prevValues[key]) ?? undefined) : undefined;
        const delta = positiveCounterDelta(current, previousValue);
        const rate = prev ? counterRate(delta, snapshot.counters.observed_at, prev.counters.observed_at) : null;
        return {
          id: key,
          label: t(counterLabels[key]),
          total: formatNumber(Number(current <= BigInt(Number.MAX_SAFE_INTEGER) ? current : BigInt(Number.MAX_SAFE_INTEGER)), locale),
          delta: delta > 0n ? formatNumber(Number(delta <= BigInt(Number.MAX_SAFE_INTEGER) ? delta : BigInt(Number.MAX_SAFE_INTEGER)), locale) : null,
          rate: rate !== null ? t('dp.ratePerSecond', {rate: rate.toFixed(rate < 10 ? 2 : 1)}) : null,
          hasDelta: delta > 0n
        };
      })
    : [];

  const mapRows: DatapathMapRow[] = snapshot.maps.map((map, index) => ({
    id: `${map.name}-${index}`,
    name: map.name,
    mapId: map.id === null ? '—' : String(map.id),
    type: map.map_type,
    entries:
      map.entries === null
        ? t('ui.fraction', {part: '—', whole: formatNumber(map.max_entries, locale)})
        : t('ui.fraction', {part: formatNumber(map.entries, locale), whole: formatNumber(map.max_entries, locale)}),
    mode: t(modeLabels[map.occupancy_mode]),
    pressure: t(pressureLabels[map.pressure]),
    tone: pressureTone(map.pressure)
  }));

  const programs: DatapathProgramRow[] | null = snapshot.programs
    ? snapshot.programs.map(program => ({
        id: String(program.id),
        name: program.name,
        type: program.program_type ?? t('ui.unknown'),
        mapCount: program.map_count === null ? '—' : formatNumber(program.map_count, locale),
        mapIds: program.map_ids.length ? program.map_ids.join(', ') : '—'
      }))
    : null;

  return {
    health: {...health, label: healthLabel(health.kind, t)},
    strip,
    healthFacts,
    flagFacts,
    mapMeters,
    countersAvailable: snapshot.counters.available,
    counterRows,
    events,
    mapRows,
    programs,
    degradations: snapshot.degradations.map(item => ({
      id: item.component,
      tooltip: item.code,
      text: oneLine(backendMessage(item.code, item.message, t), t)
    })),
    errors: snapshot.errors.map(err => ({tooltip: err.code, text: oneLine(backendMessage(err.code, err.message, t), t)}))
  };
}
