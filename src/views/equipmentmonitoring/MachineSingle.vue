<template>
  <div class="page">
    <div
      class="header"
      style="min-width: 1310px !important;align-items: center;"
    >
      <div class="Seach-Line">
        <div class="filter">
          <label for="">设备：</label>
          <Select
            size="small"
            v-model="seachInput.machineId"
            filterable
          >
            <Option
              v-for="option in machine_select"
              :value="option.id"
              :key="option.id"
            >
              {{ option.machineSn
              }}
            </Option>
          </Select>
        </div>
        <div
          class="filter"
          style="width: 200px;"
        >
          <label for="">参数名称：</label>
          <div>
            <Select
              style="width: 100px;"
              :max-tag-count="1"
              multiple
              size="small"
              clearable
              filterable
              v-model="seachInput.parameterName"
            >
              <Option
                v-for="option in machine_params_select"
                :value="option.paramCode"
                :key="option.paramCode"
              >
                {{ option.paramName == "无" ? option.paramCode : option.paramName
                }}
              </Option>
            </Select>
          </div>
        </div>

        <div
          class="filter"
          style="margin-left: -50px;"
        >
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
          class="filter"
          style="width: auto;margin-left: -50px;"
        >
          <label for="">时间范围：</label>
          <div>
            <Select
              style="width: 100px;"
              :max-tag-count="1"
              size="small"
              clearable
              filterable
              v-model="timeSelectNode"
              @on-select="handleTimeSelectOnSelect"
              @on-change="handleTimeSelectOnChange"
            >
              <Option
                v-for="option in time_select"
                :value="option.id"
                :key="option.id"
              >
                {{ option.label
                }}
              </Option>
            </Select>
          </div>
        </div>
        <DatePicker
          :disabled="isDateDisable"
          size="small"
          id="日期"
          type="datetimerange"
          :model-value="DateRg"
          confirm
          transfer
          placeholder=""
          format="yyyy-MM-dd HH:mm:ss "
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

          <!-- <Button type="warning" icon="md-settings" @click="openParameterConfigModal">参数上下限配置</Button> -->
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
      >
        <template #action="{ row }">
          <Button
            type="info"
            size="small"
            style="margin-right: 5px"
            @click="openParameterConfigModal(row)"
          >参数配置</Button>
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
      v-model="parameterConfigModalVisible"
      title="设备参数设置修改"
      :loading="loading"
      :width="400"
    >
      <div
        class="modal-body content"
        style="height: 150px; overflow-y: auto;"
      >
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>参数上限：</label>
              <Input
                size="small"
                clearable
                v-model="equipmentParamData.upper"
              ></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>参数下限：</label>
              <Input
                size="small"
                clearable
                v-model="equipmentParamData.lower"
              ></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>单位：</label>
              <Input
                size="small"
                clearable
                v-model="equipmentParamData.unit"
              ></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="cancelSetting">取消</Button>
        <Button
          type="primary"
          :loading="add_button"
          @click="saveEquipmentParam"
        >保存</Button>
        <Button @click="resetEquipmentParam">重置</Button>
      </template>
    </Modal>

  </div>
</template>

<script>
import { roleTypes } from 'element-plus';
import { Exception } from 'view-ui-plus';


export default {
  data() {
    return {
      collapseState: false,
      DateRg: [],
      tableSelectNode: {},
      isDateDisable: false,
      tableloading: false,
      page: 1,
      pagesize: 10,
      timeSelectNode: 0,
      total: 0,
      tableData: [],
      tablecheckRow: [],
      tableRow: [],
      equipmentParamData: {
        upper: "",
        lower: "",
        unit: ""
      },
      time_select: [{
        id: 0,
        label: "快速选择"
      },
      {
        id: 1,
        label: "今天"
      },
      {
        id: 2,
        label: "昨天"
      },
      {
        id: 3,
        label: "本周"
      },
      {
        id: 4,
        label: "上周"
      },
      {
        id: 5,
        label: "本月"
      },
      {
        id: 6,
        label: "上月"
      },
      {
        id: 7,
        label: "近30天"
      }
      ],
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
          key: "machineSn",
          align: "center",
        },
        {
          title: "设备名称",
          key: "machineName",
          align: "center",
        },
        {
          title: "设备型号",
          key: "machineModel",
          align: "center",
        },
        {
          title: "通道号",
          key: "channel",
          align: "center",
        },
        {
          title: "参数名称",
          key: "paramName",
          align: "center",
        },
        // {
        //   title: "参数编码",
        //   key: "paramCode",
        //   align: "center",
        // },
        {
          title: "参数值",
          key: "value",
          align: "center",
          render: (h, { row }) => {
            // 根据 OutRangeTag 决定颜色
            let color = "";
            console.log(row.outRangeTag)
            switch (row.outRangeTag) {
              case 1:
                color = "#ff0000"; // 红色
                break;
              case 2:
                color = "#ff9800"; // 橙色（警告）
                break;
              default:
                color = "";        // 默认颜色
            }
            console.log(color)
            return h(
              "span",
              {
                style: {
                  color,
                  fontWeight: row.outRangeTag ? "bold" : "normal"
                }
              },
              row.value
            );
          }
        },
        {
          title: "读取时间",
          key: "recordDateTime",
          align: "center",
        },
        {
          title: "操作",
          slot: "action",
          align: "center",
        },
      ],
      seachInput: {
        MachineId: 0,
        parameterName: [],
        channel: null,
      },

      parameterConfigModalVisible: false,
      machine_select: [],
      machine_params_select: [],
      tableHeight: 0,
    };
  },
  mounted() {

    // 初始化时间范围为上周开始到今天结束
    // this.DateRg = [
    //   new Date(new Date().setDate(new Date().getDate() - 6)).toISOString().split('T')[0] + ' 00:00:00',
    //   new Date().toISOString().split('T')[0] + ' 23:59:59'
    // ];
    this.calculateTableHeight();
    // 当天时间
    this.DateRg = [
      new Date().toISOString().split('T')[0] + ' 00:00:00',
      new Date().toISOString().split('T')[0] + ' 23:59:59'
    ];
    this.InitMachine();
    this.InitMachineParams();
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
    InitMachineParams() {

      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }
      ]


      this.$axiosgher.get("iotMdc/v1/Machine/GetMachineParamInfo", data).then((response) => {

        this.machine_params_select = response.data;
      })
        .catch((error) => { })
        .finally(() => {

        });

    },
    resetEquipmentParam() {
      Object.keys(this.equipmentParamData).forEach(key => {
        this.equipmentParamData[key] = "";
      });
    },
    saveEquipmentParam() {
      if (this.equipmentParamData.upper != "" && this.equipmentParamData.lower != "" && this.equipmentParamData.upper && this.equipmentParamData.lower && (this.equipmentParamData.upper >= this.equipmentParamData.lower)) {
        alert("设置的上限必须大于下限");
        return;
      }
      var requestData = {

        Mid: this.tableSelectNode.daqMid,
        ParameterName: this.tableSelectNode.paramCode,
        Lower: this.equipmentParamData.lower,
        Upper: this.equipmentParamData.upper,
        Unit: this.equipmentParamData.unit,
      };
      this.$axiosgher
        .post("iotMdc/v1/Machine/SetMachineParameterRangeOption", requestData)
        .then((response) => {
          alert(`保存${response.data === true ? "成功" : "失败"}`)
        })
        .catch((error) => { alert(error); })
        .finally(() => { this.parameterConfigModalVisible = false; });
    },
    cancelSetting() {
      this.parameterConfigModalVisible = false;
    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
      this.DateRg = value;
    },
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],  //查询条件

      }
      if (this.seachInput.machineId != 0) {

        // 设备id
        data.Conditions.push(this.$params("id", "Value", this.seachInput.machineId));

      }
      else {
        this.$Message.error("请选择最少一台数据！");
        return;
      }

      data.Conditions.push(this.$params("RocordDateTime", "DateRange", this.DateRg));

      if (this.seachInput.parameterName.length > 0) {
        data.Conditions.push(this.$params("ParamCodes", "DateRange", this.seachInput.parameterName));

      }

      if (this.seachInput.channel) {
        data.Conditions.push(this.$params("Channel", "Value", this.seachInput.channel));
      }


      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetMachineParamHistoryPageList", data).then((response) => {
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

      if (this.seachInput.machineId != 0) {
        // 设备id
        data.Conditions.push(this.$params("id", "Value", this.seachInput.machineId));

      }
      else {
        this.$Message.error("请选择最少一台数据！");
        return;
      }
      data.Conditions.push(this.$params("RocordDateTime", "DateRange", this.DateRg));
      if (this.seachInput.parameterName.length > 0) {
        data.Conditions.push(this.$params("ParamCodes", "DateRange", this.seachInput.parameterName));

      }
      if (this.seachInput.channel) {
        data.Conditions.push(this.$params("Channel", "Value", this.seachInput.channel));
      }
      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetMachineParamHistoryPageListV1", data).then((response) => {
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
    handleTimeSelectOnSelect(select) {
      const index = select.value;
      var isDisable = true;
      const now = new Date();
      this.DateRg = [];
      //console.log(index, this.DateRg);
      switch (index) {
        case 0:
          isDisable = false;
          break;
        case 1:
          this.DateRg[0] = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          this.DateRg[1] = now;
          break;
        case 2:
          this.DateRg = this.getYesterdayRange(now);
          break;
        case 3:
          this.DateRg[0] = this.getStartOfWeek(now);
          this.DateRg[1] = now;
          break;
        case 4:
          this.DateRg = this.getLastWeekRange(now);
          break;
        case 5:
          this.DateRg[0] = this.getStartOfMonth(now);
          this.DateRg[1] = now;
          break;
        case 6:
          this.DateRg = this.getLastMonthRange(now);
          break;
        case 7:
          this.DateRg[0] = this.get30DaysAgo(now);
          this.DateRg[1] = now;
          break;
      }
      this.isDateDisable = isDisable;
    },
    handleTimeSelectOnChange(select) {
    },
    //本周开始时间
    getStartOfWeek(now) {
      const day = now.getDay(); // 0 是周日，1 是周一
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // 调整到本周一
      const monday = new Date(now);
      monday.setDate(diff);
      monday.setHours(0, 0, 0, 0);
      return monday;
    },
    //获取上周开始时间和结束时间
    getLastWeekRange(now) {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1) - 7; // 上周一
      const start = new Date(now.getFullYear(), now.getMonth(), diff);
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);

      return [start, end];
    },
    //获取上月开始时间和结束时间
    getLastMonthRange(now) {
      const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const start = new Date(firstDayThisMonth.getFullYear(), firstDayThisMonth.getMonth() - 1, 1);
      start.setHours(0, 0, 0, 0);

      const end = new Date(firstDayThisMonth.getFullYear(), firstDayThisMonth.getMonth(), 0);
      end.setHours(23, 59, 59, 999);

      return [start, end];
    },
    //获取本月开始时间
    getStartOfMonth(now) {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      start.setHours(0, 0, 0, 0);
      return start;
    },
    //获取当前时间往前推 30 天的时间
    get30DaysAgo(now) {
      const date = new Date(now);
      date.setDate(now.getDate() - 30);
      return date;
    },
    //获取昨天开始时间和结束时间
    getYesterdayRange(now) {

      // 昨天
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);

      // 开始时间：昨天 00:00:00
      const start = new Date(yesterday);
      start.setHours(0, 0, 0, 0);

      // 结束时间：昨天 23:59:59
      const end = new Date(yesterday);
      end.setHours(23, 59, 59, 999);

      return [start, end];
    },

    openParameterConfigModal(row) {
      //console.log("openParameterConfigModal", row);
      this.parameterConfigModalVisible = true;
      this.tableSelectNode = row;
      this.$axiosgher
        .get(`iotMdc/v1/Machine/GetMachineParameterRangeOption?mid=${row.daqMid}&&name=${row.paramCode}`)
        .then((response) => {
          var responseData = response.data;
          this.equipmentParamData.lower = responseData.lower;
          this.equipmentParamData.unit = responseData.unit;
          this.equipmentParamData.upper = responseData.upper;
        })
        .catch((error) => { alert(error); })
        .finally(() => { });
    },

    getEquipmentNumbers() {
      return [...new Set(this.tableData.map(item => item.equipmentNumber))];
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