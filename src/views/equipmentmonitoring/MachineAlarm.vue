<template>
  <div class="page">
    <div class="header">
      <div
        class="Seach-Line"
        style="display: flex; align-items: center; "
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
          <Cascader
            change-on-select
            size="small"
            :data="devie_machine_tree_menu"
            @on-change="selectMachineCascader"
          >
          </Cascader>
        </div>

        <div class="filter">
          <label for="">通道号：</label>
          <InputNumber
            size="small"
            :max="10"
            :min="1"
            clearable
            v-model="seachInput.channel"
          ></InputNumber>
        </div>

        <div
          class="filterTime"
          style="width: 70px;"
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
          format="yyyy-MM-dd HH:mm:ss"
          style="margin-top:15px;margin-left:20px;width: 300px"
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
            type="primary"
            @click="exportExcel()"
          >导出</Button>
        </div>
      </div>

    </div>
    <div
      class="body_base"
      ref="bodyBase"
      style="padding-bottom: 0px;"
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
      >
        <template #action="{ row }">
          <Button
            type="primary"
            size="small"
            style="margin-right: 5px"
            @click="setAlInfo(row)"
          >配置</Button>
        </template>
      </Table>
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

    <Modal
      v-model="settingModal"
      title="报警配置"
      :loading="loading"
      :width="340"
    >
      <div
        class="modal-body content"
        style="height: 110px; overflow-y: auto;"
      >
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>故障类型：</label>
              <Select
                size="small"
                v-model="alType"
                filterable
                style="width:250px"
                @on-change="configSelectChange"
              >
                <Option
                  v-for="option in alTypeList"
                  :value="option.value"
                  :key="option.value"
                >{{ option.label
                }}
                </Option>
              </Select>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>标记方式：</label>
              <Select
                size="small"
                v-model="tagType"
                :disabled="visiableAlTag"
                filterable
                style="width:250px"
              >
                <Option
                  v-for="option in tagTypeList"
                  :value="option.value"
                  :key="option.value"
                >{{ option.label
                }}
                </Option>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.settingModal = false">取消</Button>
        <Button
          type="primary"
          :loading="add_button"
          @click="saveEquipmentParam"
        >保存</Button>
      </template>
    </Modal>

  </div>
</template>

<script>
export default {
  data() {
    return {
      visiableAlTag: true,
      alType: 0,
      tagType: 0,
      alTypeList: [
        { label: "无", value: 0 },
        { label: "停机性报警", value: 1 },
        { label: "非停机性报警", value: 2 }
      ],
      tagTypeList: [
        { label: "只标记此条记录", value: 0 },
        { label: "标记此设备的报警编号", value: 1 },
        { label: "标记此设备的报警信息", value: 2 },
        { label: "标记同类型设备的报警编号", value: 3 },
        { label: "标记同类型设备的报警信息", value: 4 },
        { label: "标记所有设备的此报警编号", value: 5 },
        { label: "标记所有设备的此报警信息", value: 6 },
      ],
      collapseState: false,
      DateRg: [], // 时间范围数组
      selectLineNode: {},
      selectRow: {},
      tableheight: 0,
      selectMachineNode: {},
      device_location_tree_menu: [],//设备位置下拉树
      devie_machine_tree_menu: [],//设备编号
      equipmentParamData: {
        upper: "",
        lower: "",
        unit: ""
      },
      tableloading: false,
      page: 1,
      settingModal: false,
      pagesize: 10,
      loading: false,
      total: 0,
      add_button: false,
      tableData: [],
      tablecheckRow: [],
      tableRow: [],
      device_location_tree_menu: [],
      tableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => h("span", params.index + (this.page - 1) * this.pagesize + 1),
          width: 80,
        },
        // { title: "设备位置", key: "machineLocationNode", align: "center",width:180 },
        { title: "设备编号", key: "machineSn", align: "center", width:  "auto"},
        { title: "设备名称", key: "machineName", align: "center", width: "auto" },
        { title: "通道号", key: "channel", align: "center", width: "auto" },
        { title: "报警编号", key: "alarmNo", align: "center", width: "auto" },
        { title: "报警信息", key: "alarmMessage", align: "center", width: "auto" },
        // { title: "轴编号", key: "axis", align: "center", width: 150 },
        { title: "开始时间", key: "startTime", align: "center", width: "auto" },
        { title: "结束时间", key: "endTime", align: "center", width: "auto" },
        { title: "持续时间", key: "duration", align: "center", width: "auto" },
        { title: "故障类型", key: "alTypeName", align: "center", width: "auto" },
        // { title: "故障原因", key: "breakdownReason", align: "center", width: "auto" },
        // { title: "解决办法", key: "solution", align: "center", width: 180 },
        { title: "操作", align: "center", width: "auto", slot: "action" }
      ],
      seachInput: {
        MachineLocationId: 0,
        breakdownType: '',
        breakdownReason: '',
        channel: null,
      },
    };
  },
  created() {
    // 初始化时间范围为上周开始到今天结束


  },
  mounted() {

    this.DateRg = [
      new Date(new Date().setDate(new Date().getDate() - 6)).toISOString().split('T')[0] + ' 00:00:00',
      new Date().toISOString().split('T')[0] + ' 23:59:59'
    ];
    this.calculateTableHeight();
    this.device_location_tree_data();
    this.search();

  },
  created() {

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
    selectime(value) {
      // 更新日期范围
      this.DateRg = value;
    },
    device_location_tree_data() {
      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo").then((response) => {
        this.device_location_tree_menu = response.data;
      })
        .catch((error) => { })
        .finally(() => {
          this.treeloding = false;
        });
    },
    selectLineCascader(value, selectData) {
      if (selectData?.length > 0) {
        //console.log(selectData);
        this.selectLineNode = selectData.pop();
      }
    },
    selectMachineCascader(value, selectData) {
      if (selectData?.length > 0) {
        this.selectMachineNode = selectData.pop();
      }
    },
    configSelectChange() {
      this.visiableAlTag = this.alType === 0;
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
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: []
      };

      if (this.seachInput.MachineLocationId && this.seachInput.MachineLocationId.length > 0) {
        data.Conditions.push(this.$params("MachineLocationId", "Value",
          Number(this.seachInput.MachineLocationId[this.seachInput.MachineLocationId.length - 1]))
        );
      }

      if (this.seachInput.breakdownType && this.seachInput.breakdownType != "") {
        data.Conditions.push(this.$params("BreakdownType", "FuzzyValue", this.seachInput.breakdownType));
      }

      //  故障原因
      if (this.seachInput.breakdownReason && this.seachInput.breakdownReason != "") {
        data.Conditions.push(this.$params("BreakdownReason", "FuzzyValue", this.seachInput.breakdownReason));
      }
      if (this.DateRg && this.DateRg != "") {
        data.Conditions.push(this.$params("StartTime", "DateRange", this.DateRg));
      }

      if (this.seachInput.channel) {
        data.Conditions.push(this.$params("Channel", "Value", this.seachInput.channel));
      }

      if (this.selectMachineNode != null && this.selectMachineNode.id)
        data.Conditions.push(this.$params("MachineSn", "Value", this.selectMachineNode.label));
      //data.Conditions.push(this.$params("Mid", "Value", this.selectMachineNode.id));
      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetAlarmPageList", data).then((response) => {
        this.tableData = response.data.currentPageData;
        this.total = response.data.totalCount;
      })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    exportExcel() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: []
      };

      if (this.seachInput.MachineLocationId && this.seachInput.MachineLocationId.length > 0) {
        data.Conditions.push(this.$params("MachineLocationId", "Value",
          Number(this.seachInput.MachineLocationId[this.seachInput.MachineLocationId.length - 1]))
        );
      }

      if (this.seachInput.breakdownType && this.seachInput.breakdownType != "") {
        data.Conditions.push(this.$params("BreakdownType", "FuzzyValue", this.seachInput.breakdownType));
      }

      if (this.seachInput.channel) {
        data.Conditions.push(this.$params("Channel", "Value", this.seachInput.channel));
      }

      //  故障原因
      if (this.seachInput.breakdownReason && this.seachInput.breakdownReason != "") {
        data.Conditions.push(this.$params("BreakdownReason", "FuzzyValue", this.seachInput.breakdownReason));
      }
      if (this.DateRg && this.DateRg != "") {
        data.Conditions.push(this.$params("StartTime", "DateRange", this.DateRg));
      }

      if (this.selectMachineNode != null && this.selectMachineNode.id)
        data.Conditions.push(this.$params("MachineSn", "Value", this.selectMachineNode.label));

      // if (this.selectMachineNode != null && this.selectMachineNode.id)
      //   data.Conditions.push(this.$params("Mid", "Value", this.selectMachineNode.id));

      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetAlarmPageListV1", data).then((response) => {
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
        });
    },
    handleSelectRow(row) { this.tablecheckRow = row; },
    handleRowChange(row) { this.tableRow = row; },
    changePage(value) { this.page = value; this.search(); },
    handlePageSize(value) { this.pagesize = value; this.search(); },
    setAlInfo(row) {
      if (row.alTagId > 0) {
        this.alType = row.alTagOption.alType;
        this.tagType = row.alTagOption.tagType;
      }
      else {
        this.alType = 0;
        this.tagType = 0;
      }

      this.visiableAlTag = !this.alType > 0;

      this.selectRow = row;
      this.settingModal = true;
    },
    saveEquipmentParam() {
      var mid = this.selectRow.mid;
      var alInfo = "";
      if (this.tagType === 3 || this.tagType === 4)
        mid = this.selectRow.machineTypeId;
      else if (this.tagType === 0)
        mid = this.selectRow.id;
      alInfo = this.tagType % 2 === 1 ? this.selectRow.alarmNo : this.selectRow.alarmMessage

      const requestData = {
        Id: this.selectRow.alTagId,
        AlType: this.alType,
        TagType: this.tagType,
        Mid: mid,
        AlInfo: alInfo
      };

      //console.log("saveEquipmentParam", requestData);

      this.$axiosgher
        .post("iotMdc/v1/Machine/AddOrUpdateMachineAlTagOption",
          requestData
        )
        .then((response) => {
          //const result = response.data === true ? "操作成功" : "操作失败";
          this.$Message.success(`操作成功`);
        })
        .finally(() => {
          this.settingModal = false;
          this.add_button = false;
        });

      this.search();
    },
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

.Button-Line {
  position: relative; // 父容器相对定位
  padding-right: 120px; // 留出右侧空间

  .filter-button {
    display: flex;
    gap: 8px;

    .expand-collapse-btn {
      position: absolute;
      right: 0; // 贴右
      top: 50%; // 垂直居中
      transform: translateY(-50%);
    }
  }
}
</style>