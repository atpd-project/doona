import {redact} from '../../api/diagnostics';
import type {HonkDatapathDiagnostics, HonkDatapathMap} from '../../api/model';
import {parseU64} from '../../api/u64';
import type {Key} from '../../i18n';

export type HonkHealthKind = 'healthy' | 'waiting' | 'map_pressure' | 'admission_pressured' | 'attachment_lost' | 'degraded' | 'disabled' | 'unverified';

export type HonkHealthAssessment = {
  kind: HonkHealthKind;
  tone: 'ok' | 'warn' | 'err';
  actionKey: Key;
};

export function comparableSample(current: HonkDatapathDiagnostics, previous?: HonkDatapathDiagnostics): HonkDatapathDiagnostics | undefined {
  if (!previous) return undefined;
  if (!current.instance_id || current.instance_id !== previous.instance_id) return undefined;
  if (current.routing_generation_id !== previous.routing_generation_id) return undefined;
  return previous;
}

export function positiveCounterDelta(current: bigint, previous?: bigint): bigint {
  if (previous === undefined || current < previous) return 0n;
  return current - previous;
}

export function counterRate(delta: bigint, observedAtIso: string, previousAtIso?: string): number | null {
  if (!previousAtIso || delta === 0n) return null;
  const now = Date.parse(observedAtIso);
  const prev = Date.parse(previousAtIso);
  if (!Number.isFinite(now) || !Number.isFinite(prev) || now <= prev) return null;
  if (delta > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return (Number(delta) * 1000) / (now - prev);
}

export function parseCounter(value: string | null | undefined): bigint | null {
  return parseU64(value ?? null);
}

export function mapUtilizationPct(map: Pick<HonkDatapathMap, 'entries' | 'max_entries'>): number | null {
  if (map.entries === null || map.max_entries <= 0 || map.entries < 0) return null;
  return Math.min(100, (map.entries / map.max_entries) * 100);
}

export function evaluateHealth(snapshot: HonkDatapathDiagnostics): HonkHealthAssessment {
  if (snapshot.state === 'disabled') {
    return {kind: 'disabled', tone: 'warn', actionKey: 'dp.act.enable'};
  }
  if (snapshot.state === 'detached') {
    return {kind: 'attachment_lost', tone: 'err', actionKey: 'dp.act.reload'};
  }
  if (snapshot.admission_pressure === true) {
    return {kind: 'admission_pressured', tone: 'err', actionKey: 'dp.act.pressure'};
  }
  const hasDegradedMap = snapshot.maps.some(map => map.pressure === 'degraded');
  const hasWarningMap = snapshot.maps.some(map => map.pressure === 'warning');
  if (hasDegradedMap || hasWarningMap) {
    return {
      kind: 'map_pressure',
      tone: hasDegradedMap ? 'err' : 'warn',
      actionKey: 'dp.act.pressure'
    };
  }
  if (snapshot.degradations.some(item => item.component === 'interface_binding')) {
    return {kind: 'waiting', tone: 'warn', actionKey: 'dp.act.wait'};
  }
  if (snapshot.state === 'degraded' || snapshot.errors.length > 0 || snapshot.degradations.length > 0) {
    return {kind: 'degraded', tone: 'err', actionKey: 'dp.act.reload'};
  }
  const hasUnavailableMap = snapshot.maps.some(map => map.pressure === 'unavailable');
  if (!snapshot.counters.available || hasUnavailableMap || snapshot.state === 'unknown') {
    return {kind: 'unverified', tone: 'warn', actionKey: 'dp.act.deep'};
  }
  return {kind: 'healthy', tone: 'ok', actionKey: 'ov.v.none'};
}

export function healthChanged(prev: HonkHealthKind | undefined, next: HonkHealthKind): boolean {
  if ((prev === 'healthy' && next === 'unverified') || (prev === 'unverified' && next === 'healthy')) return false;
  return prev !== next;
}

export function buildDiagnosticJson(snapshot: HonkDatapathDiagnostics): string {
  return `${JSON.stringify(redact(snapshot), null, 2)}\n`;
}
