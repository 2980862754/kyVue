<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">产线层级：</label>
          <Cascader
            size="small"
            :data="data"
            change-on-select
          />
        </div>

        <div class="filter">
          <label
            style="width: 180px;"
            for=""
          >参数异常类型：</label>
          <Select
            size="small"
            clearable
            filterable
            @on-change="onchange"
          >
            <Option
              v-for="(item, index) in ParameterType"
              :value="item.id"
              :label="item.name"
              :key="index"
            >
            </Option>
          </Select>
        </div>

        <div class="filter">
          <label
            style="width: 180px;"
            for=""
          >参数异常时常：</label>
          <Select
            size="small"
            clearable
            filterable
            @on-change="onchange"
          >
            <Option
              v-for="(item, index) in ParameterType"
              :value="item.id"
              :label="item.name"
              :key="index"
            >
            </Option>
          </Select>

        </div>

        <div
          class="filter"
          style="width: 100px;"
        >
          <InputNumber
            type=""
            style="width: 70px;"
            size="small"
            clearable
          ></InputNumber>
          <label style="width: 20px;">秒</label>
        </div>

      </div>
      <div
        class="Seach-Line"
        style="display: flex; align-items: center; "
        v-if="collapseState"
      >
        <div
          class="filterTime"
          style="width: 70px"
        >
          <label for="">时间范围：</label>

        </div>
        <DatePicker
          size="small"
          id="日期"
          type="datetimerange"
          :model-value="DateRg"
          confirm
          transfer
          placeholder=""
          format="yyyy-MM-dd HH:mm:ss "
          style="margin-top:15px;margin-left:20px;width: 320px"
          @on-change="selectime"
        />
      </div>
      <div class="Button-Line">
        <div class="filter-button">
          <Button
            type="primary"
            icon="ios-search"
            @click="search()"
          >查询</Button>
          <Button
            type="success"
            icon="md-add-circle"
            @click="Add()"
          >添加</Button>
          <Button
            type="warning"
            icon="md-create"
            @click="Edite()"
          >修改</Button>
          <Button
            class="expand-collapse-btn"
            type="primary"
            :icon="collapseState ? 'ios-arrow-up' : 'ios-arrow-down'"
            @click="collapseState = !collapseState"
          >
            {{ collapseState ? '收起' : '展开' }}
          </Button>
        </div>
      </div>
    </div>
    <div class="body">
      <Table
        size="small"
        :loading="tableloading"
        @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow"
        highlight-row
        :data="tableData"
        :columns="tableColumns"
        class="tableClass"
      ></Table>
      <div class="page_fy">
        <div class="pages">
          <Page
            :total="total"
            :current="page"
            @on-change="changePage"
            show-elevator
            show-sizer
            show-total
            @on-page-size-change="handlePageSize"
            :page-size-opts="[10, 20, 30, 40, 100]"
          ></Page>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      collapseState: false,
      DateRg: [],
      tableloading: false,
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [],
      tableRow: [],
      tableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h(
              "span",
              params.index + (this.page - 1) * this.pagesize + 1
            );
          },
          width: 80,
        },
        {
          title: "设备位置",
          key: "equipmentLocation",
          align: "center",
        },
        {
          title: "设备编号",
          key: "equipmentNumber",
          align: "center",
        },
        {
          title: "当前状态",
          key: "currentStatus",
          align: "center",
        },
        {
          title: "报警代码",
          key: "alarmCode",
          align: "center",
        },
        {
          title: "报警内容",
          key: "alarmContent",
          align: "center",
        },
        {
          title: "开始时间",
          key: "startTime",
          align: "center",
        },
        {
          title: "结束时间",
          key: "endTime",
          align: "center",
        },
        {
          title: "持续时间",
          key: "duration",
          align: "center",
        },
        {
          title: "故障类报警",
          key: "faultTypeAlarm",
          align: "center",
        },
        {
          title: "故障类型",
          key: "faultType",
          align: "center",
        },
        {
          title: "故障原因",
          key: "faultCause",
          align: "center",
        },
        {
          title: "解决办法",
          key: "solution",
          align: "center",
        }
      ],
      seachInput: {
        equipmentLocation: "",
      },
      data: [{
        value: 'factory_area_1',
        label: '厂区1',
        children: [
          {
            value: 'workshop_1',
            label: '车间1'
          },
          {
            value: 'workshop_2',
            label: '车间2'
          }
        ]
      }, {
        value: 'factory_area_2',
        label: '厂区2',
        children: [
          {
            value: 'workshop_3',
            label: '车间3'
          }
        ]
      }],
      ParameterType: [{
        id: 0,
        name: "异常1"
      }, {
        id: 0,
        name: "异常2"
      },
      {
        id: 0,
        name: "异常3"
      }],
      ParameterType: [{
        id: 0,
        name: "小于"
      }, {
        id: 0,
        name: "大于"
      },
      {
        id: 0,
        name: "等于"
      }]
    };
  },
  mounted() {
    this.generateMockData();
  },
  methods: {
    search() {
      this.tableloading = true;
      let filteredData = this.tableData;
      if (this.seachInput.equipmentLocation) {
        filteredData = filteredData.filter(item => item.equipmentLocation.includes(this.seachInput.equipmentLocation));
      }
      const startIndex = (this.page - 1) * this.pagesize;
      const endIndex = startIndex + this.pagesize;
      this.tableData = filteredData.slice(startIndex, endIndex);
      this.total = filteredData.length;
      this.tableloading = false;
    },
    handleSelectRow(row) {
      this.tablecheckRow = row;
    },
    handleRowChange(row) {
      this.tableRow = row;
    },
    changePage(value) {
      this.page = value;
      this.search();
    },
    handlePageSize(value) {
      this.pagesize = value;
      this.search();
    },
    generateMockData() {
      const mockData = [
        {
          equipmentLocation: "厂区1 -> 车间1",
          equipmentNumber: "EQ001",
          currentStatus: "故障",
          alarmCode: "AL001",
          alarmContent: "温度过高",
          startTime: "2025-04-22 09:00:00",
          endTime: "2025-04-22 09:30:00",
          duration: "30 分钟",
          faultTypeAlarm: "温度报警",
          faultType: "过热故障",
          faultCause: "散热风扇损坏",
          solution: "更换散热风扇"
        },
        {
          equipmentLocation: "厂区1 -> 车间2",
          equipmentNumber: "EQ002",
          currentStatus: "停机",
          alarmCode: "AL002",
          alarmContent: "电机故障",
          startTime: "2025-04-22 10:15:00",
          endTime: "2025-04-22 11:00:00",
          duration: "45 分钟",
          faultTypeAlarm: "电气报警",
          faultType: "电机短路",
          faultCause: "电线老化",
          solution: "更换电线"
        },
        {
          equipmentLocation: "厂区2 -> 车间3",
          equipmentNumber: "EQ003",
          currentStatus: "正常运行",
          alarmCode: "",
          alarmContent: "",
          startTime: "",
          endTime: "",
          duration: "",
          faultTypeAlarm: "",
          faultType: "",
          faultCause: "",
          solution: ""
        }
      ];
      this.tableData = mockData;
      this.total = mockData.length;
    }
  }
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
    // background-color: red;
    // background: url(/src/img/shangchuan.png)no-repeat;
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
      // background-color: red;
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

    // Input {

    //   height: 28px;
    //   width: 120px;
    // }
  }
}
</style>