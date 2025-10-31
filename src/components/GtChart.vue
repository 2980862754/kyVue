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
      default: () => [
        // // 运行状态
        // {
        //     "startDate": "2025-05-24T08:00:00",
        //     "endDate": "2025-05-24T09:00:00",
        //     "workStatus": 3,
        //     "stateName": "运行",
        //     "stateCode": "Running"
        // },
        // // 报警状态
        // {
        //     "startDate": "2025-05-24T09:00:00",
        //     "endDate": "2025-05-24T09:15:00",
        //     "workStatus": 17,
        //     "stateName": "报警",
        //     "stateCode": "Alarm"
        // },
        // // 离线状态
        // {
        //     "startDate": "2025-05-24T09:15:00",
        //     "endDate": "2025-05-24T10:00:00",
        //     "workStatus": 0,
        //     "stateName": "离线",
        //     "stateCode": "Offline"
        // },
        // // 待机状态
        // {
        //     "startDate": "2025-05-24T10:00:00",
        //     "endDate": "2025-05-24T10:30:00",
        //     "workStatus": 4,
        //     "stateName": "待机",
        //     "stateCode": "Idle"
        // },
        // // 调试状态
        // {
        //     "startDate": "2025-05-24T10:30:00",
        //     "endDate": "2025-05-24T11:00:00",
        //     "workStatus": 5,
        //     "stateName": "调试",
        //     "stateCode": "Debug"
        // },
        // // 短时间状态切换（运行→报警→运行）
        // {
        //     "startDate": "2025-05-24T11:00:00",
        //     "endDate": "2025-05-24T11:05:00",
        //     "workStatus": 3,
        //     "stateName": "运行",
        //     "stateCode": "Running"
        // },
        // {
        //     "startDate": "2025-05-24T11:05:00",
        //     "endDate": "2025-05-24T11:10:00",
        //     "workStatus": 17,
        //     "stateName": "报警",
        //     "stateCode": "Alarm"
        // },
        // {
        //     "startDate": "2025-05-24T11:10:00",
        //     "endDate": "2025-05-24T11:30:00",
        //     "workStatus": 3,
        //     "stateName": "运行",
        //     "stateCode": "Running"
        // }
      ]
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
            renderItem,
            clip: true,
            itemStyle: { opacity: 0.9 },
            encode: { x: [1, 2], y: 0 },
            data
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
        total: { running: 0, free: 0, alarm: 0, offline: 0, hold: 0, stop: 0, MSTR: 0, running_count: 0 }
      };

      // 完整的状态映射表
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