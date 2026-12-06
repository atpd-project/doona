import {describe, expect, it} from 'vitest';
import type {HonkDatapathDiagnostics} from '../../api/model';
import {buildDiagnosticJson, comparableSample, counterRate, evaluateHealth, healthChanged, positiveCounterDelta} from './diagnostics';

function baseSnapshot(overrides: Partial<HonkDatapathDiagnostics> = {}): HonkDatapathDiagnostics {
  return {
    observed_at: '2026-12-06T10:00:05.000Z',
    instance_id: 'inst-1',
    detail: 'summary',
    kind: 'ebpf',
    state: 'active',
    routing_generation_id: 'inst-1:datapath:40',
    admission_enabled: true,
    admission_pressure: false,
    retire_active: false,
    flags: {vpn_gate: false, vpn_ready: false, vpn_interface: null, raw_flags: 0},
    degradations: [],
    counters: {
      available: true,
      observed_at: '2026-12-06T10:00:05.000Z',
      values: {
        udp_conn_overflow: '0',
        tcp_conn_overflow: '0',
        redirect_track_insert_failure: '0',
        routing_handoff_insert_failure: '0',
        socket_identity_capture_failure: '0',
        tcp_child_proof_storage_failure: '0',
        tcp_publisher_claim_failure: '0',
        new_flow_rate_limited: '0',
        udp_reverse_learning_suspended: '0'
      },
      error: null
    },
    maps: [
      {
        name: 'CONN_STATE_MAP',
        id: 1,
        map_type: 'hash',
        entries: 1200,
        max_entries: 524288,
        occupancy_mode: 'percpu_gauge',
        pressure: 'normal',
        error: null
      }
    ],
    programs: null,
    errors: [],
    ...overrides
  };
}

describe('honk datapath diagnostics pure helpers', () => {
  it('requires matching instance_id and routing_generation_id for comparable samples', () => {
    const prev = baseSnapshot({observed_at: '2026-12-06T10:00:00.000Z'});
    expect(comparableSample(baseSnapshot(), prev)).toBe(prev);
    expect(comparableSample(baseSnapshot({instance_id: 'inst-2'}), prev)).toBeUndefined();
    expect(comparableSample(baseSnapshot({routing_generation_id: 'inst-1:datapath:41'}), prev)).toBeUndefined();
    expect(comparableSample(baseSnapshot({instance_id: ''}), prev)).toBeUndefined();
  });

  it('clamps counter deltas on reset or missing previous sample and computes rates safely', () => {
    expect(positiveCounterDelta(10n, undefined)).toBe(0n);
    expect(positiveCounterDelta(3n, 10n)).toBe(0n);
    expect(positiveCounterDelta(15n, 10n)).toBe(5n);
    expect(counterRate(10n, '2026-12-06T10:00:05.000Z', '2026-12-06T10:00:00.000Z')).toBe(2);
    expect(counterRate(10n, '2026-12-06T10:00:05.000Z', '2026-12-06T10:00:05.000Z')).toBeNull();
    expect(counterRate(10n, '2026-12-06T10:00:00.000Z', '2026-12-06T10:00:05.000Z')).toBeNull();
    expect(counterRate(10n, '2026-12-06T10:00:05.000Z', undefined)).toBeNull();
  });

  it('evaluates health precedence accurately', () => {
    expect(evaluateHealth(baseSnapshot()).kind).toBe('healthy');
    expect(evaluateHealth(baseSnapshot({state: 'disabled'})).kind).toBe('disabled');
    expect(evaluateHealth(baseSnapshot({state: 'detached'})).kind).toBe('attachment_lost');
    expect(evaluateHealth(baseSnapshot({admission_pressure: true})).kind).toBe('admission_pressured');
    expect(
      evaluateHealth(
        baseSnapshot({
          maps: [
            {
              name: 'CONN_STATE_MAP',
              id: 1,
              map_type: 'hash',
              entries: 460000,
              max_entries: 524288,
              occupancy_mode: 'percpu_gauge',
              pressure: 'degraded',
              error: null
            }
          ]
        })
      ).kind
    ).toBe('map_pressure');
    expect(
      evaluateHealth(
        baseSnapshot({
          degradations: [
            {component: 'interface_binding', code: 'interface_binding_incomplete', message: 'Pending', reason: 'waiting', since: '2026-12-06T10:00:00.000Z'}
          ]
        })
      ).kind
    ).toBe('waiting');
    expect(
      evaluateHealth(
        baseSnapshot({
          counters: {available: false, observed_at: '2026-12-06T10:00:05.000Z', values: null, error: 'map_read_failed'}
        })
      ).kind
    ).toBe('unverified');
  });

  it('suppresses healthy <-> unverified noise in timeline transitions', () => {
    expect(healthChanged('healthy', 'unverified')).toBe(false);
    expect(healthChanged('unverified', 'healthy')).toBe(false);
    expect(healthChanged('healthy', 'map_pressure')).toBe(true);
    expect(healthChanged(undefined, 'healthy')).toBe(true);
  });

  it('formats redacted diagnostic JSON output', () => {
    const json = buildDiagnosticJson(baseSnapshot());
    expect(JSON.parse(json)).toMatchObject({kind: 'ebpf', state: 'active'});
  });
});
