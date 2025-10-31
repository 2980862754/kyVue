<template>
  <div style="width: 100%; height: 100%;">
    <div :id="chartId" style="width: 100%; height: 150px;"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

function GetTimeBySecond(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(hours).padStart(2, '0')}时${String(minutes).padStart(2, '0')}分${String(secs).padStart(2, '0')}秒`;
}

export default {
  props: {
    chartId: { type: String, required: true },
    machineName: { type: String, default: "" },
    timeSliceData: { type: Array, default: () => [] },
    startTime: { type: String },
    endTime: { type: String }
  },
  data() {
    return {
      selectedQuickDate: 'today',
      seachInput: { equipmentNumber: "" }
    };
  },
  methods: {
    RenderDevOeeEcharts1(para) {
      const { data, categories } = para;
      const startTimeMs = Date.parse(this.startTime);
      const endTimeMs = Date.parse(this.endTime);
      const myChart = echarts.init(document.getElementById(this.chartId));

      function renderItem(params, api) {
        const categoryIndex = api.value(0);
        const start = [api.value(1), categoryIndex];
        const end = [api.value(2), categoryIndex];
        const height = api.size([0, 1])[1] * 0.7;
        const startCoord = api.coord(start);
        const endCoord = api.coord(end);
        const width = Math.max(1, endCoord[0] - startCoord[0]);
        return {
          type: "rect",
          shape: {
            x: startCoord[0],
            y: startCoord[1] - height / 2,
            width: width,
            height: height
          },
          style: api.style()
        };
      }

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            const start = new Date(params.value[1]).toLocaleTimeString();
            const end = new Date(params.value[2]).toLocaleTimeString();
            return `${params.marker} ${params.name}<br/>${start} - ${end}<br/>持续时间: ${GetTimeBySecond(params.value[3] / 1000)}`;
          }
        },
        dataZoom: [
          {
            type: "slider",
            filterMode: "weakFilter",
            showDataShadow: false,
            start: 0,
            end: 100
          },
          { type: "inside", filterMode: "weakFilter" }
        ],
        grid: { left: 30, right: 30, top: "5%" },
        xAxis: {
          type: 'time',
          min: startTimeMs,
          max: endTimeMs,
          axisLabel: {
            formatter: (val) => {
              const date = new Date(val);
              const year = date.getFullYear();
              const month = String(date.getMonth() + 1).padStart(2, '0');
              const day = String(date.getDate()).padStart(2, '0');
              const hour = String(date.getHours()).padStart(2, '0');
              const minute = String(date.getMinutes()).padStart(2, '0');
              return `${year}-${month}-${day} ${hour}:${minute}`;
            }
          },
          boundaryGap: false
        },
        yAxis: {
          type: 'category',
          data: categories
        },
        series: [
          {
            type: "custom",
            renderItem,
            itemStyle: { opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data
          }
        ]
      };

      myChart.clear();
      myChart.setOption(option);
      window.addEventListener('resize', () => myChart.resize());

      // 添加点击事件监听
      myChart.off('click');
      myChart.on('click', (params) => {
        if (params.componentType === 'series' && params.seriesType === 'custom') {
          const rawData = params.data.raw;
          if (rawData) {
            this.$emit('bar-click', rawData); // 将原始数据传给父组件
          }
        }
      });
    },

    FormatGanteData(machineName, timeSliceData) {
      const result = {
        data: [],
        categories: [],
        total: { running: 0, free: 0, alarm: 0, offline: 0, hold: 0, stop: 0, MSTR: 0, running_count: 0 }
      };

      const statusMap = {
        "运行": { name: "运行", color: "#19BE6B", type: "运行" },
        "待机": { name: "待机", color: "#FF9900", type: "待机" },
        "调试": { name: "调试", color: "#5CADFF", type: "调试" },
        "报警": { name: "报警", color: "#D9001B", type: "报警" },
        "离线": { name: "离线", color: "#333333", type: "离线" },
        "关机": { name: "关机", color: "#333333", type: "离线" }
      };

      if (timeSliceData.length > 0) {
        result.categories.push(machineName);
        timeSliceData.forEach((slice) => {
          const { startDate, endDate, stateName } = slice;
          const start = new Date(startDate);
          const end = new Date(endDate);
          if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
            console.warn(`无效的时间范围: ${startDate} - ${endDate}`);
            return;
          }
          const duration = (end - start) / 1000;
          const status = statusMap[stateName] || { name: stateName || "未知", color: "gray", type: "unknown" };

          result.data.push({
            name: status.name,
            value: [0, Date.parse(start), Date.parse(end), duration * 1000],
            itemStyle: { color: status.color },
            raw: slice // 把原始数据存进去，方便点击事件取出
          });

          switch (status.type) {
            case "运行": result.total.running += duration; break;
            case "待机": result.total.free += duration; break;
            case "报警": result.total.alarm += duration; break;
            case "离线": result.total.offline += duration; break;
          }
        });
      }

      return result;
    },

    search() {
      const formattedData = this.FormatGanteData(this.machineName, this.timeSliceData);
      this.RenderDevOeeEcharts1(formattedData);
    }
  },

  mounted() {
    this.search();
  }
};
</script>

<style scoped lang="less">
</style>
