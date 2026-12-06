import {useT} from '../../i18n';
import type {PageProps} from '../../shell/routes';
import Copy from '../../ui/icons/Copy';
import Cpu from '../../ui/icons/Cpu';
import Refresh from '../../ui/icons/Refresh';
import {
  ActionGroup,
  Badge,
  Button,
  Card,
  DataTable,
  Disclosure,
  Empty,
  ErrorMessage,
  HelpRow,
  InlineAlert,
  Kv,
  Light,
  PageSkeleton,
  TextTooltip,
  TimeCell
} from '../../ui/ui';
import {useDatapathPage} from './useDatapathPage';

const countersHeight = 320;
const detailTableHeight = 280;

export function Datapath(_props: PageProps) {
  const t = useT();
  const page = useDatapathPage();

  if (page.loading) return <PageSkeleton />;
  if (!page.supported && !page.error) {
    return (
      <div className="rp-page">
        <Empty>{t('ui.unavailable')}</Empty>
      </div>
    );
  }

  const vm = page.vm;

  return (
    <div className="rp-page">
      <ErrorMessage error={page.error} onRetry={page.retry} />
      {vm ? (
        <>
          <div className="rp-between">
            <div className="rp-cluster">
              <Light tone={vm.health.tone}>{vm.health.label}</Light>
              <Kv row items={vm.strip} />
            </div>
            <div className="rp-cluster">
              <ActionGroup
                actions={[
                  {
                    id: 'detail',
                    label: page.detail === 'deep' ? t('dp.lightweight') : t('dp.inspectDeep'),
                    icon: <Cpu />,
                    onAction: page.toggleDetail
                  },
                  {
                    id: 'copy',
                    label: t('dp.copyJson'),
                    icon: <Copy />,
                    onAction: page.copyJson
                  },
                  {
                    id: 'refresh',
                    label: t('ui.refresh'),
                    icon: <Refresh className="rp-spin-on-press" />,
                    isPending: page.refreshing,
                    onAction: page.retry
                  }
                ]}
              />
            </div>
          </div>

          <div className="rp-g3">
            <Card title={t('ov.f.health')}>
              <Kv items={vm.healthFacts} />
            </Card>
            <Card title={t('dp.flagsTitle')}>
              <Kv items={vm.flagFacts} />
              {(vm.errors.length > 0 || vm.degradations.length > 0) && (
                <div className="rp-cluster">
                  {vm.errors.map((err, index) => (
                    <TextTooltip key={index} text={err.tooltip}>
                      <Light small tone="err">
                        {err.text}
                      </Light>
                    </TextTooltip>
                  ))}
                  {vm.degradations.map(item => (
                    <HelpRow key={item.id} help={{title: item.text, text: item.tooltip}}>
                      <Light small tone="warn">
                        {item.text}
                      </Light>
                    </HelpRow>
                  ))}
                </div>
              )}
            </Card>
            <Card title={t('ov.f.maps')}>{vm.mapMeters.length > 0 ? <Kv items={vm.mapMeters} /> : <Empty>{t('ui.empty')}</Empty>}</Card>
          </div>

          <div className="rp-g21">
            <Card title={t('dp.countersTitle')}>
              {vm.countersAvailable ? (
                <DataTable
                  label={t('dp.countersTitle')}
                  height={countersHeight}
                  rows={vm.counterRows}
                  empty={t('ui.empty')}
                  cols={[
                    {id: 'name', label: t('ui.name'), minWidth: 180, isRowHeader: true, render: row => row.label},
                    {id: 'total', label: t('dp.total'), minWidth: 84, grow: 0, render: row => row.total},
                    {
                      id: 'delta',
                      label: t('dp.delta'),
                      minWidth: 76,
                      grow: 0,
                      drop: 1,
                      render: row => (row.hasDelta && row.delta ? <Badge tone="negative">+{row.delta}</Badge> : '0')
                    },
                    {id: 'rate', label: t('dp.rate'), minWidth: 84, grow: 0, drop: 2, render: row => row.rate ?? '—'}
                  ]}
                />
              ) : (
                <InlineAlert tone="notice">{t('ui.unavailable')}</InlineAlert>
              )}
            </Card>
            <Card title={t('dp.eventsTitle')}>
              {vm.events.length === 0 ? (
                <Empty>{t('ui.empty')}</Empty>
              ) : (
                <div className="rp-col">
                  {vm.events.map(event => (
                    <div key={event.id} className="rp-between">
                      <Light small tone={event.tone}>
                        {event.label}
                      </Light>
                      <span className="rp-label">
                        <TimeCell at={event.at} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <Card
            title={t('dp.deepInspection')}
            aside={page.detail === 'summary' ? <Button onPress={page.toggleDetail}>{t('dp.inspectDeep')}</Button> : undefined}
          >
            {page.detail === 'summary' ? (
              <p className="rp-note">{t('dp.deepPrompt')}</p>
            ) : (
              <div className="rp-col">
                <Disclosure defaultExpanded title={t('ov.f.programs')}>
                  <DataTable
                    label={t('ov.f.programs')}
                    height={detailTableHeight}
                    rows={vm.programs ?? []}
                    empty={t('ui.empty')}
                    cols={[
                      {id: 'id', label: t('dp.id'), minWidth: 64, grow: 0, render: row => row.id},
                      {id: 'name', label: t('ui.name'), minWidth: 160, isRowHeader: true, render: row => row.name},
                      {id: 'type', label: t('ui.type'), minWidth: 100, drop: 1, render: row => row.type},
                      {id: 'mapCount', label: t('ov.f.maps'), minWidth: 64, grow: 0, drop: 2, render: row => row.mapCount},
                      {id: 'mapIds', label: t('dp.mapIds'), minWidth: 120, drop: 2, render: row => row.mapIds}
                    ]}
                  />
                </Disclosure>
                <Disclosure defaultExpanded title={t('ov.f.maps')}>
                  <DataTable
                    label={t('ov.f.maps')}
                    height={detailTableHeight}
                    rows={vm.mapRows}
                    empty={t('ui.empty')}
                    cols={[
                      {id: 'id', label: t('dp.id'), minWidth: 64, grow: 0, drop: 2, render: row => row.mapId},
                      {id: 'name', label: t('ui.name'), minWidth: 160, isRowHeader: true, render: row => row.name},
                      {id: 'type', label: t('ui.type'), minWidth: 96, drop: 1, render: row => row.type},
                      {id: 'entries', label: t('dns.chart.entries'), minWidth: 120, render: row => row.entries},
                      {id: 'mode', label: t('dp.mapMode'), minWidth: 112, drop: 2, render: row => row.mode},
                      {
                        id: 'pressure',
                        label: t('dp.mapPressure'),
                        minWidth: 96,
                        grow: 0,
                        render: row => (
                          <Light small tone={row.tone}>
                            {row.pressure}
                          </Light>
                        )
                      }
                    ]}
                  />
                </Disclosure>
              </div>
            )}
          </Card>
        </>
      ) : (
        <Empty>{t('ui.unavailable')}</Empty>
      )}
    </div>
  );
}
