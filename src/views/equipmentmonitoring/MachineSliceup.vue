<template>
  <div class="page">
    <div
      class="header"
      style="min-width: 1310px !important;"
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
          style="width: 380px;"
        >
          <label for="">参数名称：</label>
          <div>
            <Select
              style="width: 300px;"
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
                {{ option.paramName == "无" ? option.paramCode : option.paramName + "(" + option.paramCode + ")"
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
          style="width: 70px;margin-left: -2px;margin-top: 17px;"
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

      <div class="Seach-Line">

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
      class="body"
      style="height: auto;overflow-x: hidden;margin-bottom: 100px;"
    >

      <div class="titlelabel">设备切片数据</div>
      <GtChart
        ref="chats"
        :key="'charts'"
        :chartId="'charts'"
        :timeSliceData="data.stateTimeSliceInfo.timeSliceData"
        @bar-click="handleNodeClick"
        :startTime="data.stateTimeSliceInfo.startDate"
        :endTime="data.stateTimeSliceInfo.endDate"
      ></GtChart>

      <div class="titlelabel">设备参数数据</div>
      <div
        ref="echarts1"
        style="width: 100%; height: 400px;margin-top: 30px;"
      ></div>

    </div>

    <Modal
      v-model="modal"
      :title="modal_title"
      :loading="loading"
      :width="600"
    >
      <div
        class="modal-body content"
        style="height: 80px; "
      >
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>状态：</label>

              <Cascader
                size="small"
                :data="select_name"
                v-model="formData.Path"
              />

              <!-- <Select size="small" clearable filterable  v-model="formData.AbnormalId">
                <Option v-for="(item, index) in select_name" :value="item.id" :label="item.title" :key="index">
                </Option>
              </Select> -->
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>备注：</label>
              <Input
                size="small"
                clearable
                v-model="formData.Remok"
              ></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>

        <Button
          type="primary"
          :loading="add_button"
          @click="save"
        >保存</Button>
      </template>
    </Modal>

  </div>
</template>

<script>

import GtChart from '../../components/GtChartTwo.vue';
import * as echarts from 'echarts';
export default {
  components: {
    GtChart // 注册组件
  },
  data() {
    return {
      add_button: false,

      select_data: null,
      modal_title: "报警备注",
      modal: false,
      collapseState: false,
      DateRg: [],
      tableloading: false,
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [],
      select_name: [],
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
          title: "参数名称",
          key: "paramName",
          align: "center",
        },
        {
          title: "参数编码",
          key: "paramCode",
          align: "center",
        },
        {
          title: "参数值",
          key: "value",
          align: "center",
        },
        {
          title: "读取时间",
          key: "recordDateTime",
          align: "center",
        },
      ],
      seachInput: {
        machineId: 0,
        parameterName: [],
        channel: null,
      },
      formData: {
        Remok: "",
        Path: [],
      },

      updata_status: false,


      parameterConfigModalVisible: false,
      parameterConfig: {
        equipmentNumber: "",
        parameterName: "",
        inputParameterName: "",
        upperLimit: null,
        lowerLimit: null
      },
      machine_select: [],
      machine_params_select: [],
      data: {
        stateTimeSliceInfo: {},
        lineChartData: {}

      },
      // ECharts 配置
      chartOption: {
        title: {
          text: ''
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          // data: ['产量', '主轴倍率', '进给倍率', '主轴速度', '报警', '主程序号', '刀具寿命']
          data: []
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        toolbox: {
          feature: {
            saveAsImage: {}
          }
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          // data: ['14:56', '14:57', '14:58', '14:59', '15:00', '15:01', '15:02']
          data: []
        },
        yAxis: {
          type: 'value'
        },
        series: [
          // {
          //   name: '产量',
          //   type: 'line',
          //   stack: 'Total',
          //   data: [120, 132, 101, 134, 90, 230, 210]
          // }
        ]
      },
    };

  },
  mounted() {

    // 初始化时间范围为上周开始到今天结束
    // this.DateRg = [
    //   new Date(new Date().setDate(new Date().getDate() - 6)).toISOString().split('T')[0] + ' 00:00:00',
    //   new Date().toISOString().split('T')[0] + ' 23:59:59'
    // ];

    this.DateRg = [
      new Date().toISOString().split('T')[0] + ' 00:00:00',
      new Date().toISOString().split('T')[0] + ' 23:59:59'
    ];

    this.InitMachine();
    this.InitMachineParams();
    this.echartsInit();
    this.alarm_status_list();
  },
  methods: {

    save() {
      console.log(this.formData.Path);
      var alInfoOptionId = 0;
      var str = "";
      for (var i = 0; i < this.formData.Path.length; i++) {
        const array = this.formData.Path[i].split('_');
        if (i === this.formData.Path.length - 1) {
          alInfoOptionId = array[0];
          str += array[1];
        }
        else
          str += array[1] + "/";

      }
      const requestData = {
        AlInfoOptionId: alInfoOptionId,
        Remok: this.formData.Remok,
        Path: str,
        Key: this.formData.Path.join('/')
      };

      if (this.updata_status) {  //修改逻辑

        var data = {
          ...requestData,
          id: this.select_data.id,
          MachinePointId: this.select_data.machinePointId


        };
        this.add_button = true;

        console.log("update", data);
        this.$axiosgher
          .post("iotMdc/v1/MachineSliceRemarks/Update",
            data
          )
          .then((response) => {
            this.$Message.success("操作成功");
            this.modal = false;

            this.search();


          })
          .finally(() => {
            this.add_button = false;
          });


      }
      else { //添加逻辑正常  



        var data = {
          ...requestData,
          MachinePointId: this.select_data.id,
        };
        this.add_button = true;

        this.$axiosgher
          .post("iotMdc/v1/MachineSliceRemarks/Add",
            data
          )
          .then((response) => {
            this.$Message.success("操作成功");
            this.modal = false;

            this.search();


          })
          .finally(() => {
            this.add_button = false;
          });

      }


    },
    alarm_status_list() {

      this.$axiosgher.get("iotMdc/v1/MachineAlInfoOption/GetMchineAlInfoTreeOptions?id=-1").then((response) => {
        this.select_name = response.data;


      })
        .catch((error) => { })
        .finally(() => {
        });;
    },

    handleNodeClick(value) {

      this.formData = {
        Remok: "",
        Path: [],
      };


      // 
      // this.select_data = value;
      // console.log(value);

      var params = {
        id: value.id,
      }

      this.$axiosgher.get("iotMdc/v1/MachineSliceRemarks/GetMachineSliceRemarks", { params }).then((response) => {



        // 无数据是添加 有数据是
        if (response.data == false) {

          this.updata_status = false;
          this.select_data = value;


        } else {
          //console.log(response.data, "有数据");
          var array = [];
          response.data.key?.split('/')?.forEach(item => {
            array.push(item);
          })

          this.formData.Path = array;
          //console.log(this.formData.Path);
          this.formData.Remok = response.data.remok;
          this.updata_status = true;

          this.select_data = response.data;
        }

        this.modal = true;





      })
        .catch((error) => { })
        .finally(() => {
        });;


    },
    echartsInit() {
      // 获取DOM元素并初始化ECharts实例
      const chartDom = this.$refs.echarts1;
      this.chartInstance = echarts.init(chartDom);

      // 设置图表配置
      this.chartInstance.setOption(this.chartOption);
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
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
      this.DateRg = value;
    },
    isTimeDifferenceLessThan24Hours(date1, date2) {
      // 确保 date1 和 date2 是 Date 对象
      if (!(date1 instanceof Date) || !(date2 instanceof Date)) {
        return false;
      }

      // 获取时间戳
      const timestamp1 = date1.getTime();
      const timestamp2 = date2.getTime();

      // 计算时间差（单位：毫秒）
      const timeDifference = Math.abs(timestamp2 - timestamp1);

      // 将时间差转换为小时
      const hoursDifference = timeDifference / (1000 * 60 * 60);

      // 判断时间差是否小于 24 小时
      return hoursDifference < 24;
    },
    search() {

      const endTime = new Date(this.DateRg[1]);
      const starTime = new Date(this.DateRg[0]);
      if (!this.isTimeDifferenceLessThan24Hours(endTime, starTime))
        this.$Message.error("不允许超过24小时");


      if (this.seachInput.machineId == 0) {

        this.$Message.error("请选择一台设备！");
        return;
      }

      var data = {
        id: this.seachInput.machineId,
        startDate: this.DateRg[0],
        endDate: this.DateRg[1],
        scadaCodeList: this.seachInput.parameterName,
        channel: this.seachInput.channel
      }



      this.$axiosgher.post("iotMdc/v1/Machine/GetMachineTimeSliceAndLineChartData", data).then((response) => {

        this.data = response.data;

        setTimeout(() => {
          this.$refs.chats.search();
        }, 500);
        this.chartOption.xAxis.data = this.data.lineChartData.categories;//x轴数据
        this.chartOption.legend.xAxis = this.data.lineChartData.categories;//图列数据

        var serice = this.data.lineChartData.series;


        serice.map(p => {

          p.type = "line";
          p.stack = 'Total';

        });

        this.chartOption.series = serice;

        this.echartsInit();






      })
        .catch((error) => { })
        .finally(() => {

        });

    },
    exportExcel() {

      const endTime = new Date(this.DateRg[1]);
      const starTime = new Date(this.DateRg[0]);
      if (!this.isTimeDifferenceLessThan24Hours(endTime, starTime))
        this.$Message.error("不允许超过24小时");

      if (this.seachInput.machineId == 0) {

        this.$Message.error("请选择一台设备！");
        return;
      }

      var data = {
        id: this.seachInput.machineId,
        startDate: this.DateRg[0],
        endDate: this.DateRg[1],
        scadaCodeList: this.seachInput.parameterName,
        channel: this.seachInput.channel
      }



      this.$axiosgher.post("iotMdc/v1/Machine/GetMachineTimeSliceAndLineChartDataV1", data).then((response) => {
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

        });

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

    openParameterConfigModal() {
      this.parameterConfigModalVisible = true;
    },
    saveParameterConfig() {
      // 这里可以添加保存配置的逻辑
      console.log('保存的参数配置:', this.parameterConfig);
      this.parameterConfigModalVisible = false;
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
  overflow: auto;
}

.title {
  background-color: #515a6e;
}

.titlelabel {
  width: 100%;
  margin: 20px;
  font-size: 18px;
  font-weight: 700;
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