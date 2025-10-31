<template>
  <div class="page">
    <div class="header">
      <div
        class="Seach-Line"
        style="display: flex; align-items: center;"
      >
        <div class="filter">
          <label for="">产线层级：</label>
          <Cascader
            change-on-select
            size="small"
            v-model="seachInput.MachineLocationId"
            :data="device_location_tree_menu"
            @on-change="selectLineCascader"
            @on-visible-change="visiableLineCascader"
          >
          </Cascader>
        </div>
        <div class="filter">
          <label for="">设备编号：</label>
          <Select
            clearable
            v-model="selectMachineNode"
            size="small"
          >
            <Option
              v-for="item in devie_machine_tree_menu"
              :key="item.id"
              :value="item.label"
              :label="item.label"
              :clearable="true"
            >
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>{{ item.label }}</span>
                <span style="color:#ccc">{{ item.label1 }}</span>
                <span style="color:#ccc">{{ item.label2 }}</span>
              </div>
            </Option>
          </Select>
          <!-- <Cascader
            change-on-select
            size="small"
            :data="devie_machine_tree_menu"
            @on-change="selectMachineCascader"
          >
          </Cascader> -->
        </div>

        <div class="filter">
          <label for="">通道号：</label>
          <InputNumber
            size="small"
            :max="10"
            :min="1"
            clearable
            v-model="channel"
          ></InputNumber>
        </div>

        <div class="filterTime">
          <label for="">时间范围：</label>
        </div>
        <DatePicker
          size="small"
          type="datetimerange"
          v-model="selectRangeTime"
          confirm
          transfer
          placeholder=""
          format="yyyy-MM-dd HH:mm:ss "
          style="margin-top:15px;margin-left:20px;width: 300px"
        />
        <div class="seach_button">
          <Button
            type="primary"
            icon="ios-search"
            @click="search()"
          >查询</Button>

          <Button
            type="primary"
            @click="exportExcel()"
          >导出</Button>
        </div>

      </div>

    </div>
    <div
      class="body_base"
      ref="bodyBase"
    >
      <Table
        size="small"
        :height="tableHeight"
        :loading="tableloading"
        @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow"
        highlight-row
        :data="tableData"
        :columns="tableColumns"
        class="tableClass"
      ></Table>
      <div
        class="page_paging"
        ref="pagePaging"
      >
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
      tableloading: false,
      selectLineNode: {},
      selectMachineNode: "",
      channel: null,
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [],
      tableRow: [],
      device_location_tree_menu: [],//设备位置下拉树
      devie_machine_tree_menu: [],//设备编号
      selectRangeTime: [],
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
          title: "设备编号",
          key: "machineSn", // 原表头中无匹配字段，使用machineSn作为设备编号
          align: "center",
          width: 120,
        },
        {
          title: "通道号",
          key: "channel", // 原表头中无匹配字段，使用machineSn作为设备编号
          align: "center",
          width: 100,
        },
        {
          title: "机床状态",
          key: "statusTypeName", // 绑定状态名称
          align: "center",
          width: 120,
        },
        {
          title: "主程序号/子程序号",
          key: "mainAndSubProgramNo", // 绑定合并后的程序号字段
          align: "center",
          width: 300,
        },
        {
          title: "主轴转速",
          key: "spindleSpeed",
          align: "center",
          width: 120,
        },
        {
          title: "主轴倍率",
          key: "spindleRate", // 修正为spindleRate（数据中是SpindleRate）
          align: "center",
          width: 120,
        },
        {
          title: "进给速度",
          key: "feedSpeed",
          align: "center",
          width: 120,
        },
        {
          title: "进给倍率",
          key: "feedRate", // 修正为feedRate（数据中是FeedRate）
          align: "center",
          width: 120,
        },
        {
          title: "设备位置",
          key: "machineLocationNode",
          align: "center",
          width: "auto",
        },
      ],
      seachInput: {
        MachineLocationId: 0,
      },
      tableHeight: 0,

    };
  },
  mounted() {


    this.device_location_tree_data(); //产线位置结构树
    this.search();//查询
    this.calculateTableHeight();
  },
  methods: {
    calculateTableHeight() {
      this.$nextTick(() => {
        // 获取DOM元素
        const bodyBase = this.$refs.bodyBase;
        const pagePaging = this.$refs.pagePaging;

        if (!bodyBase || !pagePaging) return;

        // 计算body_base的高度和内边距
        const bodyBaseHeight = bodyBase.offsetHeight;



        const bodyBaseStyle = window.getComputedStyle(bodyBase);
        const bodyBasePaddingTop = parseInt(bodyBaseStyle.paddingTop) || 0;
        const bodyBasePaddingBottom = parseInt(bodyBaseStyle.paddingBottom) || 0;

        // 计算分页区域的总高度（包含外边距）
        const pagePagingHeight = pagePaging.offsetHeight;  //分页高度
        const pagePagingStyle = window.getComputedStyle(pagePaging);
        const pagePagingMarginTop = parseInt(pagePagingStyle.marginTop) || 0;
        const pagePagingMarginBottom = parseInt(pagePagingStyle.marginBottom) || 0;
        const pagePagingTotalHeight = pagePagingHeight + pagePagingMarginTop + pagePagingMarginBottom;

        // 计算表格最终高度
        this.tableHeight = bodyBaseHeight -
          pagePagingTotalHeight -
          bodyBasePaddingTop -
          bodyBasePaddingBottom;




        // 确保表格有最小高度
        if (this.tableHeight < 100) {
          this.tableHeight = 100;
        }
      });
    },

    // 设备位置树结构
    device_location_tree_data() {




      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo").then((response) => {

        this.device_location_tree_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {
          this.treeloding = false;

        });;

    },
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],  //查询条件

      }
      if (this.seachInput.MachineLocationId != 0) {
        data.Conditions.push(this.$params("MachineLocationId", "Value", Number(this.seachInput.MachineLocationId[this.seachInput.MachineLocationId.length - 1])));
      }
      if (this.selectMachineNode != null && this.selectMachineNode != "") {
        data.Conditions.push(this.$params("MachineSn", "Value", this.selectMachineNode));
      }
      if (this.channel) {
        data.Conditions.push(this.$params("Channel", "Value", this.channel));
      }

      if (this.selectRangeTime?.length > 0) {
        const datetTime = [
          (new Date(this.selectRangeTime[0])).toLocaleString(),
          (new Date(this.selectRangeTime[1])).toLocaleString(),
        ]
        data.Conditions.push(this.$params("CreatedDate", "DateRange", datetTime));
      }



      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetPageListWithWorkStatus", data).then((response) => {
        this.tableData = response.data.currentPageData;
        this.total = response.data.totalCount;


      })
        .catch((error) => { })
        .finally(() => {

          this.tableloading = false;
        });;

    },
    exportExcel() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],  //查询条件

      }
      if (this.seachInput.MachineLocationId != 0) {
        data.Conditions.push(this.$params("MachineLocationId", "Value", Number(this.seachInput.MachineLocationId[this.seachInput.MachineLocationId.length - 1])));
      }
      if (this.selectMachineNode != null && this.selectMachineNode != "") {
        data.Conditions.push(this.$params("MachineSn", "Value", this.selectMachineNode));
      }
      if (this.channel) {
        data.Conditions.push(this.$params("Channel", "Value", this.channel));
      }

      if (this.selectRangeTime?.length > 0) {
        const datetTime = [
          (new Date(this.selectRangeTime[0])).toLocaleString(),
          (new Date(this.selectRangeTime[1])).toLocaleString(),
        ]
        data.Conditions.push(this.$params("CreatedDate", "DateRange", datetTime));
      }



      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetPageListWithWorkStatusV1", data).then((response) => {
        let resData = response.data;
        if (resData) {
          try {
            resData = resData;
          } catch (e) {
            resData = null;
          }
        }

        const excelUrl = resData?.data;
        if (excelUrl) {
          const link = document.createElement('a');
          link.href = excelUrl;
          // 提取文件名
          const fileName = excelUrl.split('/').pop().split('?')[0] || '导出数据.xlsx';
          link.download = fileName;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          this.$Message && this.$Message.error ? this.$Message.error('未获取到导出文件链接') : alert('未获取到导出文件链接');
        }
      })
        .catch((error) => { })
        .finally(() => {

          this.tableloading = false;
        });;

    },
    clearSelection(value) {
      if (this.selectMachineNode === value) {
        this.selectMachineNode = '';
      }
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
    selectLineCascader(value, selectData) {
      if (selectData?.length > 0) {
        //console.log(selectData);
        this.selectLineNode = selectData.pop();
      }
    },
    selectMachineCascader(value, selectData) {
      console.log(selectData, value, 222);
      if (selectData?.length > 0) {
        this.selectMachineNode = selectData.pop();
      }
    },
    visiableLineCascader(value) {
      if (!value) {
        this.devie_machine_tree_menu = [];
        const requestData = [{
          name: "MachineLocationId",
          type: "value",
          value: this.selectLineNode.id,
          orderBy: true,
          desc: true
        }];
        this.$axiosgher
          .post("iotMdc/v1/Machine/GetList", requestData)
          .then((response) => {
            const responseData = response.data;
            if (responseData !== null) {
              responseData.forEach(item => {
                this.devie_machine_tree_menu.push({
                  label: item.machineSn,
                  label1: item.machineName,
                  label2: item.remarks,
                  children: [],
                  id: item.id
                });
              });
              //console.log(this.devie_machine_tree_menu);
            }
          })
          .catch((e) => { alert(e); })
          .finally(() => {
          });
      }
    },
    generateMockData() {
      const mockData = [
        {
          equipmentLocation: "车间 - 产线1 -> 工位01",
          equipmentNumber: "0428007",
          machineToolStatus: "关机",
          mainSubProgramNumber: "NA / NA",
          spindleSpeed: "NA",
          spindleRatio: "NA",
          feedSpeed: 0,
          feedRatio: "NA",
        },
        {
          equipmentLocation: "车间 - 产线1 -> 工位01",
          equipmentNumber: "042800010",
          machineToolStatus: "关机",
          mainSubProgramNumber: "NA / NA",
          spindleSpeed: "NA",
          spindleRatio: "NA",
          feedSpeed: 0,
          feedRatio: "NA",
        },
        // 更多模拟数据...
        {
          equipmentLocation: "车间 - 产线2 -> 工位002",
          equipmentNumber: "042812",
          machineToolStatus: "关机",
          mainSubProgramNumber: "NA / NA",
          spindleSpeed: "NA",
          spindleRatio: "NA",
          feedSpeed: 0,
          feedRatio: "NA",
        },
      ];
      this.tableData = mockData;
      this.total = mockData.length;
    },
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