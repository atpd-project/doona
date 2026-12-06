import {describe, expect, it} from 'vitest';
import type {HonkDatapathDiagnostics} from '../../api/model';
import {translate} from '../../i18n';
import {datapathView} from './view';

const t = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]) => translate('en', key, params);

function sample(overrides: Partial<HonkDatapathDiagnostics> = {}): HonkDatapathDiagnostics {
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
    flags: {vpn_gate: true, vpn_ready: true, vpn_interface: 'tun0', raw_flags: 3},
    degradations: [],
    counters: {
      available: true,
      observed_at: '2026-12-06T10:00:05.000Z',
      values: {
        udp_conn_overflow: '2',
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
        id: 101,
        map_type: 'hash',
        entries: 460_000,
        max_entries: 524_288,
        occupancy_mode: 'percpu_gauge',
        pressure: 'degraded',
        error: null
      },
      {
        name: 'REDIRECT_TRACK',
        id: 102,
        map_type: 'hash',
        entries: 52_000,
        max_entries: 65_536,
        occupancy_mode: 'percpu_gauge',
        pressure: 'warning',
        error: null
      }
    ],
    programs: null,
    errors: [],
    ...overrides
  };
}

describe('datapathView', () => {
  it('builds metered occupancy facts with pressure tones and hides programs in summary mode', () => {
    const prev = sample({
      observed_at: '2026-12-06T10:00:00.000Z',
      counters: {
        available: true,
        observed_at: '2026-12-06T10:00:00.000Z',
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
      }
    });
    const vm = datapathView(sample(), prev, [], 'en-US', t);
    expect(vm.health.kind).toBe('map_pressure');
    expect(vm.health.tone).toBe('err');
    expect(vm.mapMeters.map(item => (typeof item === 'object' && !Array.isArray(item) ? item.meter?.tone : undefined))).toEqual(['err', 'warn']);
    expect(vm.counterRows[0].delta).toBe('2');
    expect(vm.counterRows[0].rate).not.toBeNull();
    expect(vm.programs).toBeNull();
  });

  it('exposes deep program and map inspection rows when detail is deep', () => {
    const vm = datapathView(
      sample({
        detail: 'deep',
        programs: [{id: 7, name: 'lan_ingress', program_type: 'sched_cls', map_count: 2, map_ids: [101, 102]}]
      }),
      undefined,
      [],
      'en-US',
      t
    );
    expect(vm.programs).toHaveLength(1);
    expect(vm.programs?.[0].mapIds).toBe('101, 102');
  });
});
