<template>
  <div style="width: 100%;height: 100%; ">
    <div
      :id="chartId"
      style="height: 150px; "
      :style="{width:widths}"
    ></div>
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
    // 新增 chartId 属性，接收唯一 ID
    chartId: {
      type: String,
      required: true
    },
    machineName: {
      type: String,
      default: ""
    },
    timeSliceData: {
      type: Array,
      default: () => []
    },
    startTime: {
      type: String,
      default: ""
      // default: "2025-05-24T07:30:00"
    },
    endTime: {
      type: String,
      default: ""
      // default: "2025-05-24T12:00:00"
    },
    widths: {
      type: String,
      default: "1080px"
      // default: "2025-05-24T12:00:00"
    },
  },
  data() {
    return {
      selectedQuickDate: 'today',
      seachInput: {
        equipmentNumber: ""
      }
    };
  },
  methods: {
    RenderDevOeeEcharts1(para) {
      const { data, categories } = para;
      // 使用传入的时间范围
      let startTimeMs = Date.parse(this.startTime);
      let endTimeMs = Date.parse(this.endTime);

      // 计算视图范围（默认从startTime开始，展示4小时范围）
      const viewDuration = 4 * 3600 * 1000; // 4小时
      const viewEndTime = Math.min(startTimeMs + viewDuration, endTimeMs);

      const myChart = echarts.init(document.getElementById(this.chartId));

      // 自定义渲染函数
      function renderItem(params, api) {
        const categoryIndex = api.value(0);
        const start = [api.value(1), categoryIndex];
        const end = [api.value(2), categoryIndex];
        const height = api.size([0, 1])[1] * 0.7;

        const startCoord = api.coord(start);
        const endCoord = api.coord(end);

        // 确保宽度不为零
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

      // 计算合理的刻度间隔
      const duration = endTimeMs - startTimeMs;
      const tickCount = Math.min(10, Math.max(2, Math.floor(duration / (6 * 3600 * 1000))));
      const tickInterval = duration / (tickCount - 1);

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            const start = new Date(params.value[1]).toLocaleTimeString();
            const end = new Date(params.value[2]).toLocaleTimeString();
            return `${params.marker} ${params.name}<br/>${start} - ${end}<br/>持续时间: ${GetTimeBySecond(params.value[3] / 1000)}`;
          }
        },
        legend: {
          data: ['运行', '空闲', '报警', '调试', '关机'],
          selectedMode: false,
          top: -5,
          left: 'center',
          formatter: (name) => {
            const total = para.total.total;
            let value = 0;
            switch (name) {
              case '运行': value = para.total.running; break;
              case '空闲': value = para.total.free; break;
              case '报警': value = para.total.alarm; break;
              case '调试': value = para.total.debug || 0; break;
              case '关机': value = para.total.offline; break;
            }
            const percent = total ? ((value / total) * 100).toFixed(1) : 0;
            return `${name}: (${percent}%)`;
          }
        },
        dataZoom: [
          {
            type: "slider",
            filterMode: "weakFilter",
            showDataShadow: false,
            // startValue: startTimeMs,  // 从startTime开始
            // endValue: viewEndTime     // 默认展示4小时范围
          },
          { type: "inside", filterMode: "weakFilter" }
        ],
        grid: { left: 30, right: 30, top: "5%" },
        xAxis: {
          type: 'time',
          min: startTimeMs,
          max: endTimeMs,
          axisLabel: {
            formatter: (val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          },
          axisTick: {
            alignWithLabel: true,
            interval: tickInterval
          },
          boundaryGap: false
        },
        yAxis: { data: categories },
        series: [
          {
            type: "custom",
            name: "运行",
            renderItem,
            clip: true,
            itemStyle: { color: "#19BE6B", opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data: data.filter(d => d.name === "运行")
          },
          {
            type: "custom",
            name: "空闲",
            renderItem,
            clip: true,
            itemStyle: { color: "#FF9900", opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data: data.filter(d => d.name === "空闲")
          },
          {
            type: "custom",
            name: "报警",
            renderItem,
            clip: true,
            itemStyle: { color: "#D9001B", opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data: data.filter(d => d.name === "报警")
          },
          {
            type: "custom",
            name: "调试",
            renderItem,
            clip: true,
            itemStyle: { color: "#5CADFF", opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data: data.filter(d => d.name === "调试")
          },
          {
            type: "custom",
            name: "关机",
            renderItem,
            clip: true,
            itemStyle: { color: "#333333", opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data: data.filter(d => d.name === "关机" || d.name === "离线")
          }
        ]
      };

      myChart.clear();
      myChart.setOption(option);

      // 添加窗口大小变化时的重绘
      window.addEventListener('resize', () => {
        myChart.resize();
      });
    },


    FormatGanteData(machineName, timeSliceData) {
      const result = {
        data: [],
        categories: [],
        total: { running: 0, free: 0, alarm: 0, offline: 0, debug: 0, total: 0 }
      };

      
      // 完整的状态映射表
      const statusMap = {
        "运行": { name: "运行", color: "#19BE6B", type: "运行" },
        "空闲": { name: "空闲", color: "#FF9900", type: "空闲" },
        "待机": { name: "空闲", color: "#FF9900", type: "待机" },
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

          // 验证时间有效性
          if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
            console.warn(`无效的时间范围: ${startDate} - ${endDate}`);
            return;
          }


          const duration = (end - start) / 1000;
          const status = statusMap[stateName] || { name: stateName || "未知", color: "gray", type: "unknown" };

          result.data.push({
            eqpt_id: "设备ID",
            name: status.name,
            value: [0, Date.parse(start), Date.parse(end), duration * 1000],
            itemStyle: { color: status.color }
          });


          result.total.total += duration;
          switch (status.type) {
            case "运行": result.total.running += duration; break;
            case "待机":
            case "空闲": result.total.free += duration; break;
            case "报警": result.total.alarm += duration; break;
            case "关机":
            case "离线": result.total.offline += duration; break;
            case "调试": result.total.debug += duration; break;
          }
        });
      }


      return result;
    },

    search() {
      // console.log('渲染数据:', this.timeSliceData);
      const formattedData = this.FormatGanteData(
        this.machineName,
        this.timeSliceData
      );
      this.RenderDevOeeEcharts1(formattedData);
    }
  },
  mounted() {
    this.search();
  }
};
</script>

<style lang="less" scoped></style>