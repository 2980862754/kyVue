<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">公司：</label>
          <Cascader
            size="small"
            :data="data"
            change-on-select
          />
        </div>

        <div class="filter">
          <label for="">车间：</label>
          <Cascader
            size="small"
            :data="data"
            change-on-select
          />
        </div>

        <div class="filter">
          <label for="">组：</label>
          <Cascader
            size="small"
            :data="data"
            change-on-select
          />
        </div>

        <div
          class="filter"
          style="width: 200px;"
        >
          <label for="">生产线：</label>
          <Cascader
            size="small"
            :data="data"
            change-on-select
          />
        </div>

        <div class="filter">
          <label for="">工位：</label>
          <Cascader
            size="small"
            :data="data"
            change-on-select
          />
        </div>
      </div>
      <div class="Seach-Line">
        <div
          class="filterTime"
          style="width: 350px; height: 24px;"
        >
          <label for="">创建日期：</label>
          <DatePicker
            size="small"
            id="日期"
            type="datetimerange"
            :model-value="DateRg"
            confirm
            transfer
            placeholder=""
            format="yyyy-MM-dd"
            style="width: 200px"
            @on-change="selectime"
          />
        </div>

        <div class="filter">
          <label for="">快捷日期：</label>
          <Select
            size="small"
            v-model="selectedQuickDate"
            style="width: 100px; margin-left: 10px"
            @on-change="handleQuickDateSelect"
          >
            <Option
              label="今天"
              value="today"
            ></Option>
            <Option
              label="这周"
              value="thisWeek"
            ></Option>
            <Option
              label="本月"
              value="thisMonth"
            ></Option>
          </Select>
        </div>
      </div>
      <div class="Button-Line">
        <div class="filter-button">
          <Button
            type="primary"
            @click="search()"
          >查询</Button>
          <Button
            type="primary"
            @click="Add()"
          >清空查询</Button>
          <Button
            type="primary"
            @click="Edite()"
          >数据导出</Button>
        </div>
      </div>
    </div>
    <div class="body">
      <!-- 时间稼动率图表容器 -->
      <div
        ref="time稼动率ChartRef"
        style="width: 100%; height: 50%;padding:20px;"
      ></div>
      <!-- 实时节拍图图表容器 -->
      <div
        ref="实时节拍图ChartRef"
        style="width: 100%; height: 50%;padding:20px;"
      ></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  data() {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    return {
      start_time: formatDate(start),
      end_time: formatDate(end),
      DateRg: [formatDate(start), formatDate(end)],
      selectedQuickDate: 'today', // 默认选择今天
      seachInput: {
        equipmentNumber: "",
      },
      data: [
        {
          value: 'beijing',
          label: '北京',
          children: [
            {
              value: 'gugong',
              label: '故宫',
            },
            {
              value: 'tiantan',
              label: '天坛',
            },
            {
              value: 'wangfujing',
              label: '王府井',
            },
          ],
        },
        {
          value: 'jiangsu',
          label: '江苏',
          children: [
            {
              value: 'nanjing',
              label: '南京',
              children: [
                {
                  value: 'fuzimiao',
                  label: '夫子庙',
                },
              ],
            },
            {
              value: 'suzhou',
              label: '苏州',
              children: [
                {
                  value: 'zhuozhengyuan',
                  label: '拙政园',
                },
                {
                  value: 'shizilin',
                  label: '狮子林',
                },
              ],
            },
          ],
        },
      ],
    };
  },
  methods: {
    search() {
      // 这里原本的搜索逻辑依赖表格数据，现在可根据实际情况修改
      console.log('执行搜索操作');
    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    handleQuickDateSelect(value) {
      console.log("快捷日期选择:", value);

      const now = new Date();
      let start, end;

      switch (value) {
        case 'today':
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
          break;
        case 'thisWeek':
          const firstDay = now.getDate() - now.getDay();
          start = new Date(now.getFullYear(), now.getMonth(), firstDay);
          end = new Date(now.getFullYear(), now.getMonth(), firstDay + 7);
          break;
        case 'thisMonth':
          start = new Date(now.getFullYear(), now.getMonth(), 1);
          end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          break;
        default:
          return;
      }

      // 格式化日期为 yyyy-MM-dd
      const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      this.DateRg = [formatDate(start), formatDate(end)];
      this.start_time = formatDate(start);
      this.end_time = formatDate(end);

      console.log("日期范围:", this.DateRg);
    },
    Add() {
      // 清空查询逻辑
      console.log('清空查询操作');
    },
    Edite() {
      // 数据导出逻辑
      console.log('数据导出操作');
    }
  },
  mounted() {
    // 初始化时间稼动率图表实例
    const time稼动率Chart = echarts.init(this.$refs.time稼动率ChartRef);
    const time稼动率Option = {
      title: {
        text: '时间稼动率',
      },
      xAxis: {
        type: 'category',
        // 这里需替换为实际工位数据
        data: ['工位1', '工位2', '工位3'],
      },
      yAxis: {
        type: 'value',
        name: '效率 (%)',
      },
      series: [
        {
          // 这里需替换为实际效率数据
          data: [80, 90, 85],
          type: 'bar',
        },
      ],
    };
    time稼动率Chart.setOption(time稼动率Option);

    // 初始化实时节拍图图表实例
    const 实时节拍图Chart = echarts.init(this.$refs.实时节拍图ChartRef);
    const 实时节拍图Option = {
      title: {
        text: '实时节拍图',
      },
      xAxis: {
        type: 'category',
        // 这里需替换为实际工位数据
        data: ['工位1', '工位2', '工位3'],
      },
      yAxis: {
        type: 'value',
        name: 'CT (S)',
      },
      series: [
        {
          // 这里需替换为实际CT数据
          data: [10, 12, 11],
          type: 'bar',
        },
      ],
    };
    实时节拍图Chart.setOption(实时节拍图Option);
  },
};
</script>

<style lang="less" scoped>
.content {
  display: flex;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
}
// .Seach-Line{
//   height: 50px;
// }

.filter {
  width: 190px;
}

.page {
}

.title {
  background-color: #515a6e;
}

.modal-body {
  height: 200px;

  .upload {
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px dashed #dddddd;
  }

  .Unloadimg-Input {
    width: 120px;
    height: 120px;
    /* background-color: red; */
    /* background: url(/src/img/shangchuan.png)no-repeat; */
    background-size: 100% 100%;
  }

  .modal-body-left {
    float: left;
    width: 25%;
    height: 100%;
  }

  .modal-body-right {
    float: left;
    width: 100%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;
      /* background-color: red; */
    }
  }

  .modal-filter {
    height: 50px;
    width: 240px;
    float: left;
    display: flex;
    align-items: center;
    justify-content: center;

    Input {
      line-height: 29px;
    }

    .Radio-Class {
      width: 60px;
    }

    label {
      font-size: 12px;
      width: 150px;
      text-align: right;
    }

    /* Input {
      height: 28px;
      width: 120px;
    } */
  }
}
</style>