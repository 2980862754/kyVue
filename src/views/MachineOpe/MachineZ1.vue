<template>
  <div class="page">
    <div class="header_base">
      <div class="Seach-Line">
        <div class="filter_base">
          <label>厂区：</label>
          <Cascader size="small" v-model="seachInput.machineLocationId" change-on-select
            :data="device_location_tree_menu">
          </Cascader>
        </div>
        <div class="filter_base" style="min-width: 400px;">
          <label>设备：</label>

          <Select size="small" :max-tag-count="1" v-model="seachInput.MachineIds" multiple filterable>
            <Option v-for="option in machine_select" :value="option.id" :key="option.id">
              {{ option.machineName
              }}
            </Option>
          </Select>
        </div>

        <div class="filter_base">
          <label>统计维度：</label>

          <Select size="small" v-model="seachInput.splitCode" filterable placeholder="请选择">

            <Option v-for="option in splitCodeSelect" :value="option.value" :key="option.value">
              {{ option.label }}
            </Option>
          </Select>
        </div>


        <div class="filter_base">
          <label>快捷日期：</label>
          <Select size="small" v-model="shortcutDate" clearable style="width: 120px;" @on-change="handleShortcutChange">
            <Option value="day">天</Option>
            <Option value="week">周</Option>
            <Option value="month">月</Option>
            <Option value="year">年</Option>
          </Select>
        </div>

        <div class="filterTime_base" style="min-width: 368px;">
          <label>时间范围：</label>
          <DatePicker placeholder="选择日期范围" @on-clear="clearTime" size="small" type="datetimerange" :model-value="DateRg"
            confirm transfer format="yyyy-MM-dd HH:mm:ss" @on-change="selectime"></DatePicker>
        </div>
      </div>
      <div class="Seach-Line">



        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button :loading="excelLoding" type="primary" icon="ios-cloud-upload" @click="exportExcel">
            统计导出
          </Button>
        </div>
      </div>


    </div>

    <div class="body_base" ref="bodyBase" style="margin-top:10px;">


      <div class="content-block">
        <h3 class="block-title">机床开机率与利用率</h3>
        <!-- 图表容器：通过样式设置高度，不再写内联固定高度 -->
        <div ref="lineChart" class="chart-container"></div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from "echarts";

export default {
  data() {
    return {
      splitCodeSelect: [
        { value: 1, label: "天、班次" }, // SplitCode.Hour (1)
        { value: 2, label: "周、班次" }, // SplitCode.Class (2)
        { value: 3, label: "月、周" }, // SplitCode.Day (3)
        { value: 4, label: "年" } // SplitCode.Month (4)
      ],
      seachInput: { factory: "", machineGroup: "", machineLocationId: 0, splitCode: 1, MachineIds: null },
      start_time: (() => {
        const d = new Date();
        d.setDate(d.getDate() - (d.getDay() || 7) - 6); // 计算上周周一
        return d.toISOString().split('T')[0] + ' 00:00:00';
      })(),
      end_time: (() => {
        const d = new Date();
        d.setDate(d.getDate() - (d.getDay() || 7)); // 计算上周周日
        return d.toISOString().split('T')[0] + ' 00:00:00';
      })(),
      DateRg: [],
      shortcutDate: "",
      factoryList: [
        { value: "A厂", label: "A厂" },
        { value: "B厂", label: "B厂" },
      ],
      machineGroupList: [
        { value: "车床组", label: "车床组" },
        { value: "铣床组", label: "铣床组" },
      ],


      barChartInstance: null,
      device_location_tree_menu: [],//设备位置下拉选择
      machine_select: [],
      chartData: {},
      excelLoding: false,
    };
  },

  mounted() {
    this.DateRg = [this.start_time, this.end_time];
    this.search();
    this.device_location_tree_data();
    this.InitMachine();
  },



  methods: {
    InitMachine() {

      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }
      ]


      this.$axiosgher.post("iotMdc/v1/Machine/GetList", data).then((response) => {


        this.machine_select = response.data;
      })
        .catch((error) => { })
        .finally(() => {

        });

    },
    device_location_tree_data() {

      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo").then((response) => {

        this.device_location_tree_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {


        });;

    },
    clearTime() {
      this.DateRg = [];
      this.start_time = null;
      this.end_time = null;
    },

    selectime(value) {
      if (value[0] === '') return;
      // const startDate = new Date(value[0]).toISOString().split('T')[0];
      // const endDate = new Date(value[1]).toISOString().split('T')[0];
      // this.start_time = startDate + ' 00:00:00';
      // this.end_time = endDate + ' 23:59:59';

      // this.start_time = value[0] + ' 00:00:00';
      // this.end_time = value[1] + ' 23:59:59';
          this.start_time = value[0];
      this.end_time = value[1];
      this.DateRg = [this.start_time, this.end_time];
    },

    handleShortcutChange(value) {
      if (!value) return;
      const now = new Date();
      let startDate, endDate;
      switch (value) {
        case 'day': startDate = new Date(now.setHours(0, 0, 0, 0)); endDate = new Date(now.setHours(23, 59, 59, 999)); break;
        case 'week':
          const dayOfWeek = now.getDay() || 7;
          startDate = new Date(now.setDate(now.getDate() - dayOfWeek + 1));
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(now.setDate(now.getDate() + 6));
          endDate.setHours(23, 59, 59, 999);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          startDate.setHours(0, 0, 0, 0);
          endDate.setHours(23, 59, 59, 999);
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          endDate = new Date(now.getFullYear(), 11, 31);
          startDate.setHours(0, 0, 0, 0);
          endDate.setHours(23, 59, 59, 999);
          break;
      }
      this.start_time = this.formatDate(startDate);
      this.end_time = this.formatDate(endDate);
      this.DateRg = [this.start_time, this.end_time];
    },

    formatDate(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      const h = String(date.getHours()).padStart(2, '0');
      const mi = String(date.getMinutes()).padStart(2, '0');
      const s = String(date.getSeconds()).padStart(2, '0');
      return `${y}-${m}-${d} ${h}:${mi}:${s}`;
    },

    search() {


      const data = {
        StartTime: this.start_time || null,
        EndTime: this.end_time || null,
        MachineLocationId: this.seachInput.machineLocationId,
        MachineIds: this.seachInput.MachineIds,
        splitCode: this.seachInput.splitCode

      };

      if (data.MachineLocationId.length > 0) {
        data.MachineLocationId = Number(data.MachineLocationId[data.MachineLocationId.length - 1]);
      }
      else {
        data.MachineLocationId = null;
      }
      this.$axiosgher
        .post("iotMdc/v1/MachineStatistics/GetBoardDeviceOee", data)
        .then((response) => {

          console.log(response.data); this.chartData = response.data;


        })
        .catch(() => { })
        .finally(() => this.initLineChart());
    },

    exportExcel() {


      const data = {
        StartTime: this.start_time || null,
        EndTime: this.end_time || null,
        MachineLocationId: this.seachInput.machineLocationId,
        MachineIds: this.seachInput.MachineIds,
        splitCode: this.seachInput.splitCode,
        ToExcel: 1

      };

      if (data.MachineLocationId.length > 0) {
        data.MachineLocationId = Number(data.MachineLocationId[data.MachineLocationId.length - 1]);
      }
      else {
        data.MachineLocationId = null;
      }
      this.$axiosgher
        .post("iotMdc/v1/MachineStatistics/GetBoardDeviceOee", data, {
          responseType: 'blob'
        })
        .then((response) => {
          const blob = new Blob([response.data], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `稼动率统计_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${new Date().toTimeString().slice(0, 5).replace(/:/g, '')}.xlsx`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          this.excelLoding = false;


        })
        .catch(() => { })
        .finally(() => this.initLineChart());
    },

    initLineChart() {
      const chartDom = this.$refs.lineChart;
      if (!chartDom) return;
      const myChart = echarts.init(chartDom);

      // 关键1：提取动态键（X轴标签）并排序
      const xLabels = Object.keys(this.chartData); // 获取所有键（如["9月29号夜班", "9月30号白班", ...]）

      // 关键2：对键进行排序（按时间顺序，适配日期格式）
      const sortedXLabels = xLabels.sort((a, b) => {
        // 将标签转换为可比较的日期（适配"9月29号夜班"、"2025年10月"等格式）
        const dateA = new Date(a.replace(/[号班年]/g, '-').replace('月', '-').replace('日', ''));
        const dateB = new Date(b.replace(/[号班年]/g, '-').replace('月', '-').replace('日', ''));
        return dateA - dateB; // 按时间升序排列
      });

      // 关键3：提取对应的值（Y轴数据），并转换为数字（去掉%符号）
      const yValues = sortedXLabels.map(label => {
        const value = this.chartData[label]; // 获取"NaN%"或具体百分比
        return value === "NaN%" ? NaN : Number(value.replace("%", "")); // 转换为数字或NaN
      });

      // 关键4：更新图表配置，使用处理后的动态数据
      const option = {
        tooltip: {
          trigger: "axis",
          formatter: "{b}<br/>稼动率: {c}%" // 显示标签+百分比
        },
        legend: { data: ["稼动率"], textStyle: { fontSize: 14 } },
        grid: { top: "15%", left: "3%", right: "3%", bottom: "10%", containLabel: true },
        xAxis: {
          type: "category",
          data: sortedXLabels, // X轴使用排序后的动态标签
          axisLabel: { rotate: 30 } // 标签旋转避免重叠
        },
        yAxis: {
          type: "value",
          name: "%",
          min: 0,
          max: 100,
          axisLabel: { formatter: "{value}%" } // Y轴显示百分比符号
        },
        series: [
          {
            name: "稼动率",
            type: "line",
            data: yValues, // Y轴使用转换后的动态数据
            itemStyle: { color: "#4a90e2" },
            connectNulls: true // 连接NaN值，避免折线断裂
          }
        ]
      };

      // 渲染图表
      myChart.setOption(option);

      // 窗口大小变化时自适应
      window.addEventListener("resize", () => {
        myChart.resize();
      });


    },

    initBarChart(barXData, barYData) {
      const chartDom = this.$refs.barChart;
      if (!chartDom) return;

      if (this.barChartInstance) {
        this.barChartInstance.dispose();
      }

      this.barChartInstance = echarts.init(chartDom);

      const barOption = {
        tooltip: {
          trigger: 'item',
          formatter: function (params) {
            return `${params.name}<br/>${params.value.toFixed(2)} 分钟`;
          }
        },
        grid: {
          top: '15%',
          left: '3%',
          right: '3%',
          bottom: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: barXData,
          axisLabel: { rotate: 30 }
        },
        yAxis: {
          type: 'value',
          name: '分钟',
          min: 0
        },
        series: [
          {
            name: 'Direct',
            type: 'bar',
            data: barYData,
            barWidth: '60%',
            itemStyle: { color: '#4a90e2' } // 可自定义颜色
          }
        ]
      };

      this.barChartInstance.setOption(barOption, true);


    }


  }
};
</script>

<style lang="less" scoped>
.page {
  padding: 10px;
  height: 100%;
  box-sizing: border-box;
  /* 让 padding 不影响整体高度 */
  display: flex;
  flex-direction: column;
  /* 纵向排列：搜索栏在上，图表区在下 */
}


.Seach-Line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;

  .filter_base,
  .filterTime_base {
    display: flex;
    align-items: center;

    label {
      margin-right: 5px;
      font-size: 13px;
    }
  }

  .filter-button {
    display: flex;
    gap: 10px;
  }
}

/* 4. 图表区容器：占满剩余高度 */
.body_base {
  flex: 1;
  /* 自动填充 page 剩余高度 */
  margin-top: 10px;
  height: calc(100% - 70px);
  /* 兼容旧浏览器：总高 - 搜索栏高度 - 间距 */
  box-sizing: border-box;
}

.content-block {
  width: 100%;
  height: 100%;
  /* 占满 body_base 高度 */
  background: #fff;
  padding: 15px;
  border-radius: 6px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.block-title {
  font-size: 14px;
  margin-bottom: 10px;
  font-weight: bold;
  line-height: 1;
  /* 减少标题占用高度 */
}

/* 5. 图表容器：占满内容区剩余高度 */
.chart-container {
  flex: 1;
  /* 填充 content-block 剩余高度 */
  width: 100%;
  min-height: 200px;
  /* 最小高度，避免数据为空时容器消失 */
}
</style>
