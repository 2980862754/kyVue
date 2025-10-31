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
        <div class="filter_base">
          <label>设备：</label>
          <Select size="small" v-model="seachInput.MachineId" filterable>
            <Option v-for="option in machine_select" :value="option.id" :key="option.id">
              {{ option.machineName }}
            </Option>
          </Select>
        </div>
        <div class="filter_base">
          <label>快捷日期：</label>
          <Select size="small" v-model="shortcutDate" clearable style="width: 120px;" @on-change="handleShortcutChange">
            <Option value="day">今天</Option>
            <Option value="week">本周</Option>
            <Option value="month">本月</Option>
            <Option value="year">本年</Option>
          </Select>
        </div>
        <div class="filterTime_base">
          <label>时间范围：</label>
          <DatePicker placeholder="选择日期范围" @on-clear="clearTime" size="small" type="datetimerange" :model-value="DateRg"
            confirm transfer format="yyyy-MM-dd HH:mm:ss" @on-change="selectime"></DatePicker>
        </div>
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button :loading="excelLoding" type="primary" icon="ios-cloud-upload" @click="exportExcel">
            统计导出
          </Button>
        </div>
      </div>
      <div class="Seach-Line"></div>
    </div>

    <!-- 关键：移除固定高度，通过样式实现自适应 -->
    <div class="body_base" ref="bodyBase">
      <div class="content-block">
        <h3 class="block-title">机床辅助状态统计</h3>
        <!-- 图表容器：通过样式设置高度，不再写内联固定高度 -->
        <div ref="barChart" class="chart-container"></div>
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
        { value: 1, label: "按天统计" },
        { value: 2, label: "按周统计" },
        { value: 3, label: "按月统计" },
        { value: 4, label: "按年统计" }
      ],
      seachInput: { factory: "", machineGroup: "", machineLocationId: 0, splitCode: 0, MachineId: 0 },
      start_time: (() => {
        const d = new Date();
        d.setDate(d.getDate() - (d.getDay() || 7) - 6);
        return d.toISOString().split('T')[0] + ' 00:00:00';
      })(),
      end_time: (() => {
        const d = new Date();
        d.setDate(d.getDate() - (d.getDay() || 7));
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
      device_location_tree_menu: [],
      machine_select: [],
      excelLoding:false,
    };
  },

  mounted() {
    this.DateRg = [this.start_time, this.end_time];
    this.search();
    this.device_location_tree_data();
    this.InitMachine();
    // 监听窗口 resize，确保图表跟随窗口缩放
    window.addEventListener('resize', this.handleWindowResize);
  },

  beforeUnmount() {
    // 销毁组件时移除监听，避免内存泄漏
    window.removeEventListener('resize', this.handleWindowResize);
    if (this.barChartInstance) {
      this.barChartInstance.dispose();
    }
  },

  methods: {
    // 导出Excel
    exportExcel() {
      const data = {
        StartTime: this.start_time || null,
        EndTime: this.end_time || null,
        MachineLocationId: this.seachInput.machineLocationId.length > 0
          ? Number(this.seachInput.machineLocationId[this.seachInput.machineLocationId.length - 1])
          : 0,
        MachineId: this.seachInput.MachineId
      };
      this.excelLoding = true;


      this.$axiosgher.post("iotMdc/v1/MachineStatistics/ExportDocument", data, {
        responseType: 'blob'
      })
        .then((response) => {
          const blob = new Blob([response.data], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `辅助统计_${new Date().toISOString().slice(0,10).replace(/-/g,'')}${new Date().toTimeString().slice(0,5).replace(/:/g,'')}.xlsx`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          this.excelLoding = false;
        })
        .catch((error) => {
          this.excelLoding = false;
        }).finally(()=>{

         
        });
    },
    InitMachine() {
      const data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }
      ];
      this.$axiosgher.post("iotMdc/v1/Machine/GetList", data)
        .then((response) => {
          this.machine_select = response.data;
        })
        .catch((error) => { })
        .finally(() => { });
    },

    device_location_tree_data() {
      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo")
        .then((response) => {
          this.device_location_tree_menu = response.data;
        })
        .catch((error) => { })
        .finally(() => { });
    },

    clearTime() {
      this.DateRg = [];
      this.start_time = null;
      this.end_time = null;
      // console.log("走了这里");

    },

    selectime(value) {
      if (value[0] === '') return;
      // const startDate = new Date(value[0]).toISOString().split('T')[0];
      // const endDate = new Date(value[1]).toISOString().split('T')[0];
      this.start_time = value[0];
      this.end_time = value[1];
      this.DateRg = [this.start_time, this.end_time];
    },

    handleShortcutChange(value) {
      if (!value) return;
      const now = new Date();
      let startDate, endDate;
      switch (value) {
        case 'day':
          startDate = new Date(now.setHours(0, 0, 0, 0));
          endDate = new Date(now.setHours(23, 59, 59, 999));
          break;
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
      // 处理厂区ID参数（修复原代码大小写错误：machineLocationId 统一）
      const data = {
        StartTime: this.start_time || null,
        EndTime: this.end_time || null,
        MachineLocationId: this.seachInput.machineLocationId.length > 0
          ? Number(this.seachInput.machineLocationId[this.seachInput.machineLocationId.length - 1])
          : 0,
        MachineId: this.seachInput.MachineId
      };

      this.$axiosgher.post("iotMdc/v1/MachineStatistics/GetAlarmstatistics", data)
        .then((response) => {
          const rawBarData = response.data?.chart?.barChart || [];
          const barXData = rawBarData.map(item => item.name);
          const barYData = rawBarData.map(item => item.value);
          // console.log(rawBarData);

          this.initBarChart(barXData, barYData);
        })
        .catch(() => { })
        .finally(() => this.initLineChart());


    },

    initLineChart() {
      const chartDom = this.$refs.lineChart;
      if (!chartDom) return;
      const myChart = echarts.init(chartDom);
      myChart.setOption(this.lineChartConfig.option);

    },

    initBarChart(barXData, barYData) {
      const chartDom = this.$refs.barChart;
      if (!chartDom) return;

      // 销毁旧实例，避免重复渲染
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
          top: "15%",
          left: "3%",
          right: "3%",
          bottom: "10%",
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
            name: '辅助状态时长',
            type: 'bar',
            data: barYData,
            barWidth: '60%',
            itemStyle: { color: '#4a90e2' }
          }
        ]
      };

      this.barChartInstance.setOption(barOption, true);
    },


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