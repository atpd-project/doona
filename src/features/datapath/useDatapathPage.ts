import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {HonkDatapathDetail, HonkDatapathDiagnostics} from '../../api/model';
import {supportsHonkDatapathDiagnostics} from '../../api/engines';
import {LOCALE, useLang, useT} from '../../i18n';
import {useCapabilities, useHonkDatapathDiagnostics, useVersion} from '../../store';
import {toast} from '../../ui/ui';
import {buildDiagnosticJson, comparableSample, evaluateHealth, healthChanged, type HonkHealthKind} from './diagnostics';
import {datapathView, healthLabel, type DatapathEvent} from './view';

const MAX_EVENTS = 40;

export function useDatapathPage() {
  const t = useT();
  const lang = useLang();
  const locale = LOCALE[lang];
  const [detail, setDetail] = useState<HonkDatapathDetail>('summary');
  const capabilities = useCapabilities();
  const version = useVersion();
  const supported = supportsHonkDatapathDiagnostics(capabilities.data, version.data);
  const resource = useHonkDatapathDiagnostics(supported, detail);
  const previousRef = useRef<HonkDatapathDiagnostics | undefined>(undefined);
  const previousHealthRef = useRef<HonkHealthKind | undefined>(undefined);
  const [previousSample, setPreviousSample] = useState<HonkDatapathDiagnostics | undefined>(undefined);
  const [events, setEvents] = useState<DatapathEvent[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const snapshot = resource.data;
  useEffect(() => {
    if (!snapshot) return;
    const comparable = comparableSample(snapshot, previousRef.current);
    const priorHealth = comparable ? previousHealthRef.current : undefined;
    const assessment = evaluateHealth(snapshot);
    if (healthChanged(priorHealth, assessment.kind)) {
      const entry: DatapathEvent = {
        id: `${snapshot.observed_at}/${assessment.kind}`,
        at: snapshot.observed_at,
        kind: assessment.kind,
        tone: assessment.tone,
        label: healthLabel(assessment.kind, t)
      };
      setEvents(current => [entry, ...current].slice(0, MAX_EVENTS));
    }
    setPreviousSample(previousRef.current);
    previousRef.current = snapshot;
    previousHealthRef.current = assessment.kind;
  }, [snapshot, t]);

  const vm = useMemo(() => (snapshot ? datapathView(snapshot, previousSample, events, locale, t) : null), [snapshot, previousSample, events, locale, t]);

  const toggleDetail = useCallback(() => {
    setDetail(current => (current === 'deep' ? 'summary' : 'deep'));
  }, []);

  const copyJson = useCallback(() => {
    if (!snapshot) return;
    void navigator.clipboard
      .writeText(buildDiagnosticJson(snapshot))
      .then(() => toast('positive', t('ui.recordCopied')))
      .catch(() => toast('negative', t('ui.recordCopyFailed')));
  }, [snapshot, t]);

  const retry = useCallback(() => {
    setRefreshing(true);
    void Promise.resolve(resource.refetch()).finally(() => setRefreshing(false));
  }, [resource]);

  return {
    supported,
    detail,
    loading: capabilities.loading || (supported && resource.loading && !snapshot),
    refreshing,
    error: capabilities.error ?? resource.error,
    retry,
    toggleDetail,
    copyJson,
    vm
  };
}
