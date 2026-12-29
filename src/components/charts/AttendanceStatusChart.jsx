import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  BarChart,
  GridComponent,
  TooltipComponent,
  CanvasRenderer,
]);

const SERIES = [
  { key: 'total_vts', name: 'Total VTs', color: '#1257f5' },
  { key: 'present', name: 'Present', color: '#4fc895' },
];

const emptyChart = {
  categories: [],
  total_vts: [],
  present: [],
  absent: [],
  on_leave: [],
  on_duty: [],
};

const AttendanceStatusChart = ({ data = emptyChart, title = 'Attendance Status' }) => {
  const chartElementRef = useRef(null);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const option = useMemo(() => {
    const categories = data.categories || [];
    const axisColor = isDark ? '#93a1bf' : '#44527a';
    const lineColor = isDark ? '#2b3a66' : '#dce5f4';
    const valueLabel = { show: true, position: 'right', color: isDark ? '#eaf1fb' : '#0b1640', fontWeight: 600 };
    return {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: '"DM Sans", system-ui, sans-serif' },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (value) => Number(value || 0).toLocaleString('en-IN'),
      },
      grid: { top: 8, left: 8, right: 48, bottom: 8, containLabel: true },
      xAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: axisColor, formatter: (value) => Number(value).toLocaleString('en-IN') },
        splitLine: { lineStyle: { color: lineColor, type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: categories,
        axisTick: { show: false },
        axisLabel: { color: axisColor, width: 150, overflow: 'truncate' },
        axisLine: { lineStyle: { color: lineColor } },
      },
      series: SERIES.map(({ key, name, color }) => ({
        name,
        type: 'bar',
        barMaxWidth: 26,
        data: data[key] || [],
        itemStyle: { color, borderRadius: [0, 4, 4, 0] },
        label: valueLabel,
      })),
    };
  }, [data, isDark]);

  useEffect(() => {
    if (!chartElementRef.current) return undefined;
    const chart = echarts.init(chartElementRef.current);
    chart.setOption(option, true);
    const resizeObserver = new ResizeObserver(() => chart.resize());
    resizeObserver.observe(chartElementRef.current);
    return () => {
      resizeObserver.disconnect();
      chart.dispose();
    };
  }, [option]);

  const height = Math.max(240, (data.categories || []).length * 64);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
        <div className="flex gap-5">
          {SERIES.map(({ key, name, color }) => (
            <span key={key} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <span className="h-3 w-6 rounded" style={{ backgroundColor: color }} />
              {name}
            </span>
          ))}
        </div>
      </div>
      <div className="max-h-[480px] overflow-y-auto">
        <div ref={chartElementRef} style={{ height }} className="w-full" role="img" aria-label={title} />
      </div>
    </div>
  );
};

export default AttendanceStatusChart;
