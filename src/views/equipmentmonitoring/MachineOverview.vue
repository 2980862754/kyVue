<template>
  <div
    class="page"
    @scroll="handleScroll"
  >
    <div
      class="page-top"
      style="cursor: pointer;"
    >

      <!-- 运行状态按钮 - 增加选中样式绑定 -->
      <div
        class="page-top-item border_green"
        @click="GetOverview_of_equipment_status('运行')"
        :class="{ 'status-active': currentStatus === '运行' }"
      >
        <div class="page-top-item-title green"></div>
        <div class="page-top-item-body">
          <div class="page-top-item-body-left">
            <div class="page-top-item-body-left-number">{{ equipment_operation_data.runningCount }}</div>
            <span>运行(台)</span>
          </div>
          <div class="page-top-item-body-right">
            <div class="page-top-item-body-right-yuan green_transparent">
              <Icon
                class="Icons green-color"
                type="ios-play-outline"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 调试状态按钮 - 增加选中样式绑定 -->
      <div
        class="page-top-item border_blue"
        @click="GetOverview_of_equipment_status('调试')"
        :class="{ 'status-active': currentStatus === '调试' }"
      >
        <div class="page-top-item-title blue"></div>
        <div class="page-top-item-body">
          <div class="page-top-item-body-left">
            <div class="page-top-item-body-left-number">{{ equipment_operation_data.debugCount }}</div>
            <span>手动/调试(台)</span>
          </div>
          <div class="page-top-item-body-right">
            <div class="page-top-item-body-right-yuan blue_transparent">
              <Icon
                class="Icons blue-color "
                type="ios-warning-outline"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 待机状态按钮 - 增加选中样式绑定 -->
      <div
        class="page-top-item border_yellow"
        @click="GetOverview_of_equipment_status('待机')"
        :class="{ 'status-active': currentStatus === '待机' }"
      >
        <div class="page-top-item-title yellow"></div>
        <div class="page-top-item-body">
          <div class="page-top-item-body-left">
            <div class="page-top-item-body-left-number">{{ equipment_operation_data.idleCount }}</div>
            <span>空闲(台)</span>
          </div>
          <div class="page-top-item-body-right">
            <div class="page-top-item-body-right-yuan yellow_transparent">
              <Icon
                class="Icons yellow-color"
                type="ios-hammer-outline"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 报警状态按钮 - 增加选中样式绑定 -->
      <div
        class="page-top-item border_red"
        @click="GetOverview_of_equipment_status('报警')"
        :class="{ 'status-active': currentStatus === '报警' }"
      >
        <div class="page-top-item-title red"></div>
        <div class="page-top-item-body">
          <div class="page-top-item-body-left">
            <div class="page-top-item-body-left-number">{{ equipment_operation_data.alarmCount }}</div>
            <span>报警(台)</span>
          </div>
          <div class="page-top-item-body-right">
            <div class="page-top-item-body-right-yuan red_transparent">
              <Icon
                class="Icons red-color "
                type="ios-warning-outline"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 离线状态按钮 - 增加选中样式绑定 -->
      <div
        class="page-top-item border_black"
        @click="GetOverview_of_equipment_status('离线')"
        :class="{ 'status-active': currentStatus === '离线' }"
      >
        <div class="page-top-item-title black"></div>
        <div class="page-top-item-body">
          <div class="page-top-item-body-left">
            <div class="page-top-item-body-left-number">{{ equipment_operation_data.offlineCount }}</div>
            <span>关机(台)</span>
          </div>
          <div class="page-top-item-body-right">
            <div class="page-top-item-body-right-yuan black_transparent">
              <Icon
                class="Icons black-color"
                type="ios-power"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="page-body">
      <div
        class="page-body-item"
        v-for="item, index in data"
        :key="index"
      >
        <div class="title">{{ item.machineLocationNode }}</div>
        <div
          class="page-top-item"
          v-for="items in item.machineList"
          :key="items.id"
        >
          <Carousel>
            <CarouselItem
              v-for="child in items.children"
              :key="child.id"
            >
              <div
                class="page-top-item-title "
                :class="GetClass(child.statusTypeName)"
              >
                <div class="machine_name">{{ child.machineName }}</div>
                <div style="float: right;">
                  <Icon type="ios-arrow-forward"></Icon>
                </div><span style="float: right;">{{ child.statusTypeName }}</span>
                <span
                  @click="showData(child)"
                  style="float: right;margin-right: 5px; z-index: 9999999999;"
                >详情</span>
              </div>
              <!--设备麻将图-->
              <div
                class="page-top-item-body"
                @click="seach_details(child)"
              >
                <div class="page-top-item-body-left">
                  <div
                    class="page-top-item-body-left-number"
                    style="width: 100%;"
                  >{{ child.duration }}</div>
                  <div class="page-top-item-body-left-div">
                    <Icon
                      type="ios-remove-circle-outline"
                      color="black"
                    ></Icon>
                    <span>当前通道号：{{child.channel}}</span>

                  </div>
                </div>
              </div>
            </CarouselItem>
          </Carousel>

        </div>
      </div>

      <div style="width: 100%;height: 5px; float: right;position: relative;">
        <div
          style="position: absolute; bottom: -10%; left: 50%; transform: translate(-50%, -50%); "
          v-if="AddLoding"
        >
          <Spin />
        </div>
      </div>
    </div>
    <div class="page-bottom"></div>

    <Modal
      v-model="modal"
      :fullscreen="true"
      @on-visible-change="cleareModel"
    >
      <div
        style="height: 100%;width: 100%;"
        ref="ModelH"
      >
        <Tabs
          value="name1"
          style="width: 100%;height:100%; overflow-y: auto;"
        >
          <TabPane
            label="数据总览"
            name="name1"
            style="width: 100%;height: 100%;padding: 0px 13px;"
          >
            <div style="width: 100%;height: 100%;">
              <div
                class="top"
                style="margin-bottom: 13px;"
                ref="ModelWeight"
              >
                <div class="top-left">
                  <div class="top-left-item">
                    <div class="top-left-item-circle"></div>
                    <div class="top-left-item-label">时间稼动率</div>
                    <div class="top-left-item-percentage">{{ todayOee.totalValue }}%</div>
                  </div>
                  <div
                    class="top-left-item"
                    v-for="item in todayOee.shiftValues"
                  >
                    <div class="top-left-item-label">{{ item.shiftName }}</div>
                    <div class="top-left-item-percentage">{{ item.shiftValue }}%</div>
                  </div>
                </div>
                <div
                  class="top-left"
                  style="margin-left: 2%;"
                >
                  <div class="top-left-item">
                    <div class="top-left-item-circle">
                      <div class="top-left-item-circle-ico">
                        <Icon type="ios-calculator-outline" />
                      </div>
                    </div>
                    <div class="top-left-item-label">产量</div>
                    <div class="top-left-item-percentage">{{ todayNumber.totalValue }}</div>
                  </div>
                  <div
                    class="top-left-item"
                    v-for="item in todayNumber.shiftValues"
                  >
                    <div class="top-left-item-label">{{ item.shiftName }}</div>
                    <div class="top-left-item-percentage">{{ item.shiftValue }}</div>
                  </div>
                </div>
              </div>
              <div
                class="titles"
                v-if="selectItem != null"
              >{{ selectItem.machineName }}</div>

              <div
                class="data-bottom"
                v-for="item in map_data"
              >
                <div class="data-bottom-left"><span style="width: 20px;">{{ item.shiftName }}</span></div>
                <div class="data-bottom-right">
                  <div class="data-bottom-right-item">
                    <span
                      class="label-title"
                      style="margin:0px 10px;width: 80px;text-align: center;"
                    >时间线</span>
                    <div
                      class="data-bottom-right-item-line"
                      v-for="items, index in item.hourYieldList"
                    >
                      <div
                        class="data-bottom-right-item-line-s"
                        style=""
                      >
                        <div
                          class="data-bottom-right-item-line-hourly_output"
                          :style="{ borderRight: index === item.hourYieldList.length - 1 ? '1px solid black' : '', width: GetWidth(item.hourYieldList.length) }"
                        >
                          {{ items.times }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="data-bottom-right-item">
                    <span
                      class="label-title"
                      style="margin:0px 10px;width: 80px;text-align: center;"
                    >小时产出</span>
                    <div
                      class="data-bottom-right-item-line"
                      v-for="items, index in item.hourYieldList"
                    >
                      <div
                        class="data-bottom-right-item-line-s"
                        style=""
                      >
                        <div
                          class="data-bottom-right-item-line-hourly_output"
                          :style="{ borderRight: index === item.hourYieldList.length - 1 ? '1px solid black' : '', width: GetWidth(item.hourYieldList.length) }"
                        >
                          {{ items.yield }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="data-bottom-right-item">
                    <span
                      class="label-title"
                      style="margin:0px 10px;width: 56px;text-align: center;height: 150px; line-height: 150px;"
                    >状态切片</span>
                    <div class="gtt">
                      <!-- :widths="modelWeight + 'px'"  -->
                      <GtChart
                        v-if="modelWeight > 0"
                        :widths="modelWeight + 'px'"
                        :key="item.shiftCode"
                        :chartId="item.shiftCode"
                        :timeSliceData="item.timeSliceInfo.timeSliceData"
                        :startTime="item.timeSliceInfo.startDate"
                        :endTime="item.timeSliceInfo.endDate"
                      ></GtChart>
                    </div>
                  </div>
                  <div
                    class="data-bottom-right-item"
                    style="display: flex;"
                  >
                    <span
                      class="label-title"
                      style="margin:0px 10px;width: 56px;text-align: center;"
                    >状态汇总</span>
                    <div class="flex_status">
                      <div
                        class="flex_status-item green"
                        style="background-color: #19be6b"
                      >运行</div>
                      <div class="flex_status-itemTwo">{{ formatSeconds(item.timeSliceInfo.runningTotalSeconds) }}</div>
                    </div>
                    <div class="flex_status">
                      <div
                        class="flex_status-item"
                        style="background-color: #5cadff"
                      >手动/调试</div>
                      <div class="flex_status-itemTwo">{{ formatSeconds(item.timeSliceInfo.debugTotalSeconds) }}</div>
                    </div>
                    <div class="flex_status">
                      <div
                        class="flex_status-item"
                        style="background-color: #FF9900"
                      >空闲</div>
                      <div class="flex_status-itemTwo">{{ formatSeconds(item.timeSliceInfo.idleTotalSeconds) }}</div>
                    </div>
                    <div class="flex_status">
                      <div
                        class="flex_status-item"
                        style="background-color: #D9001B"
                      >报警</div>
                      <div class="flex_status-itemTwo">{{ formatSeconds(item.timeSliceInfo.alarmTotalSeconds) }}</div>
                    </div>
                    <div
                      class="flex_status"
                      style="margin-right: 0px;"
                    >
                      <div
                        class="flex_status-item"
                        style="background-color: #333333"
                      >关机/离线 </div>
                      <div class="flex_status-itemTwo">{{ formatSeconds(item.timeSliceInfo.offlineTotalSeconds) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabPane>

          <TabPane
            label="实时数据"
            name="name2"
            style="width: 100%;padding: 0px 13px;"
          >
            <!-- <div ref="echarts1" style="width: 1200px; height: 600px;margin-top: 30px; "></div> -->
            <!-- :style="{ height: totalHeightOfPopupWindow + 'px' }" -->
            <div
              style="width: 100%;     display: flex;
    justify-content: center; /* 水平居中 */
    align-items: center; /* 垂直居中 */"
              :style="{ height: (totalHeightOfPopupWindow * 0.8) + 'px' }"
            >
              <div
                ref="echarts1"
                style="width: 90%;margin-top: 30px; height: 100%;z-index: 9999999;"
              ></div>
            </div>
            <!-- <div ref="echarts1" style="width: 100%;margin-top: 30px; height: 600px " ></div> -->
          </TabPane>

          <TabPane
            label="实时监控"
            name="name3"
            style="width: 100%;padding: 0px 13px;height: auto;"
          >
            <div style="width: 100%; height: 100%; padding: 5px; background-color: #ccc;">
              <div class="tabs-header">
                <div
                  class="tabs-header-left"
                  style="margin-right: 2.5px;"
                >
                  <Table
                    size="small"
                    :height="firstTableHeight"
                    :data="tableData"
                    :columns="tableColumns"
                    class="tableClass"
                  >
                  </Table>
                </div>
                <div
                  class="tabs-header-right"
                  style="margin-left: 2.5px;"
                >
                  <Table
                    size="small"
                    :height="firstTableHeight"
                    :data="tableData2"
                    :columns="tableColumns2"
                    class="tableClass"
                  >
                  </Table>
                </div>
              </div>
              <div
                class="tabs-body"
                style="margin-top: 5px;"
              >
                <Table
                  size="small"
                  :data="tableData3"
                  :height="secondTableHeight"
                  :columns="tableColumns3"
                  class="tableClass"
                >
                </Table>
              </div>
            </div>
          </TabPane>
        </Tabs>
      </div>
      <template #footer>
        <Button @click="this.modal = false">取消</Button>
      </template>
    </Modal>

    <Modal
      v-model="modal2"
      title="详细信息"
      :width="350"
    >
      <div
        class="modal-body"
        style="height: auto"
      >
        <div class="info-row">
          <div class="label">设备编号：</div>
          <div class="value">{{ machinedata.machineSn }}</div>
        </div>

        <div class="info-row">
          <div class="label">设备名称：</div>
          <div class="value">{{ machinedata.machineName }}</div>
        </div>

        <div class="info-row">
          <div class="label">MID：</div>
          <div class="value">{{ machinedata.daqMid }}</div>
        </div>
        <div class="info-row">
          <div class="label">产线：</div>
          <div class="value">{{ machinedata.machineLocationNode }}</div>
        </div>

      </div>

      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>

      </template>
    </Modal>

    <div
      v-if="lodins_tab"
      style="width: 100%;height: 100%; position: relative; z-index: 99999999999; top: 50%; left: 50%; transform: translate(-50%, -50%);"
    >
      <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">
        <Spin />
      </div>
    </div>

    <div
      v-if="tab_click_loding"
      style="position: fixed; inset: 0; z-index: 99999999999; background-color: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; align-items: center;"
    >
      <div>
        <Spin />
      </div>
    </div>
  </div>
</template>

<script>
import mqtt from 'mqtt';
import * as echarts from 'echarts';
import GtChart from '../../components/GtChart.vue';
import debounce from 'lodash/debounce';
import { CarouselItem } from 'view-ui-plus';
export default {
  components: {
    GtChart
  },
  data() {
    return {
      mqttClient: null,
      isConnected: false,
      client: null,
      machinedata: {},
      equipment_operation_data: {
        offlineCount: 0,
        runningCount: 0,
        alarmCount: 0,
        idleCount: 0,
        debugCount: 0
      },
      magnification: 1.4,
      data: [],
      modal_title: '今日状态',
      modal: false,
      modal2: false,
      MachineStatusName: '',
      currentStatus: '', // 新增：用于记录当前选中的状态

      chartOption: {
        title: { text: '' },
        tooltip: { trigger: 'axis' },
        legend: { data: [] },
        grid: { left: '3%', right: '4%', bottom: '5%', containLabel: true },
        toolbox: { feature: { saveAsImage: {} } },
        xAxis: { type: 'category', boundaryGap: false, data: [] },
        yAxis: { type: 'value' },
        series: []
      },
      tableColumns: [
        { title: "伺服轴", key: "axisName", align: "center" },
        { title: "机械坐标", key: "value", align: "center" }
      ],
      tableColumns2: [
        { title: "参数名称", key: "axisName", align: "center" },
        { title: "参数值", key: "value", align: "center" }
      ],
      tableColumns3: [
        { title: "报警编号", key: "AlarmNo", align: "center" },
        { title: "报警内容", key: "AlarmMessage", align: "center" },
        // { title: "轴", key: "Axis", align: "center" },
        // { title: "报警类型", key: "type", align: "center" }
      ],
      tableData3: [],
      size: 5,
      AddLoding: false,
      map_data: [],
      todayOee: [],
      todayNumber: [],
      lodins_tab: false,
      tab_click_loding: false,
      timeline: [],
      machineRunTime: [],
      timer: null,
      selectItem: null,
      subscription_theme: "",
      realtime_data: null,
      realtime_data_translate: null,
      parameter_chinese_name: [],
      popUpWidth: 0,
      modelWeight: 0,
      modelheight: 0,
      tabHeight: 0,
      firstTableHeight: 0,
      secondTableHeight: 0,
      totalHeightOfPopupWindow: 0,
      interval: 100,
      InitChart: true,


      // remove_field: ['累计通电时间', '刀具编号', 'cc', '累计加工时间', '备用刀具编号','当前使用刀具编号','累计切削时间'], //折线图不需要的字段
      remove_field: [], //折线图不需要的字段
      axisData: ["X轴绝对坐标", "Y轴绝对坐标", "Z轴绝对坐标", "X轴机械坐标", "Y轴机械坐标", "Z轴机械坐标", "X轴工件坐标", "Y轴工件坐标", "Z轴工件坐标", "X轴剩余坐标", "Y轴剩余坐标", "Z轴剩余坐标"]
    };
  },
  mounted() {


    // 启动循环计时器
    this.startResizeTimer();

    this.get_parameter_chinese_name();
    this.$nextTick(() => {
      this.echartsInit();

    });
    this.GetTopDate();
    this.GetOverview_of_equipment_status();
    var _this = this;

  },
  watch: {

    // realtime_data(newVal, oldVal) {
    //   if (newVal == null) {
    //     this.realtime_data_translate = null;
    //     return;
    //   }

    //   const codeToNameMap = {};
    //   this.parameter_chinese_name.forEach(item => {
    //     if (item.scadaCode) {
    //       codeToNameMap[item.scadaCode] = item.paramName;
    //     }
    //   });

    //   const translatedData = {};
    //   Object.keys(newVal).forEach(key => {
    //     if (key === 'al') return;
    //     const translatedKey = codeToNameMap[key] || key;
    //     translatedData[translatedKey] = newVal[key];
    //   });
    //   this.realtime_data_translate = translatedData;

    //   // console.log("翻译前:" + JSON.stringify(newVal));
    //   // console.log("翻译表:" + JSON.stringify(this.parameter_chinese_name));
    //   // console.log("翻译后:" + JSON.stringify(this.realtime_data_translate));

    //   //备份---
    //   var legend_data = [];
    //   var chartOption_series = [];
    //   // 用于存储默认不选中的配置
    //   var legendSelected = {};

    //   for (const [key, value] of Object.entries(this.realtime_data_translate)) {
    //     if (!this.axisData.includes(key) && key != "t" && this.canConvertToNumber(value)) {
    //       legend_data.push(key);

    //       legendSelected[key] = false;
    //       const series = { name: key, type: "line", stack: 'Total', data: [] };
    //       chartOption_series.push(series);
    //     }
    //   }

    //   if (this.chartOption.series.length == 0) {
    //     this.chartOption.series = chartOption_series;


    //   }
    //   this.chartOption.series.map(p => {
    //     if (this.canConvertToNumber(this.realtime_data_translate[p.name])) {
    //       p.data.push(this.realtime_data_translate[p.name]);
    //     }
    //   });

    //   if (this.InitChart) {

    //     // 设置图例数据和默认不选中状态
    //     this.chartOption.legend = {
    //       data: legend_data,
    //       selected: legendSelected  // 添加这一行，设置所有系列默认不选中
    //     };

    //     this.InitChart = false;
    //   }
    //   else {
    //     this.chartOption.legend.selected = {};
    //     this.chartOption.data = legend_data;
    //   }
    //   this.chartOption.xAxis.data.push(newVal.t);

    //   this.chartInstance.setOption(this.chartOption, {
    //     notMerge: false, // 允许合并配置（增量更新）
    //   });

    //   //备份---






    // },

    realtime_data(newVal, oldVal) {
      if (newVal == null) {
        this.realtime_data_translate = null;
        return;
      }

      const codeToNameMap = {};
      this.parameter_chinese_name.forEach(item => {
        if (item.scadaCode) {
          codeToNameMap[item.scadaCode] = item.paramName;
        }
      });

      const translatedData = {};
      Object.keys(newVal).forEach(key => {
        if (key === 'al') 
      {
        this.tableData3=[];
        if(newVal[key] && newVal[key]!="0")
      {
        const alarmList = JSON.parse(newVal[key]);
        this.tableData3=alarmList;
      }
        return;
      }
        const translatedKey = codeToNameMap[key] || key;
        translatedData[translatedKey] = newVal[key];
      });
      this.realtime_data_translate = translatedData;

      // console.log("翻译前:" + JSON.stringify(newVal));
      // console.log("翻译表:" + JSON.stringify(this.parameter_chinese_name));
      // console.log("翻译后:" + JSON.stringify(this.realtime_data_translate));

      var legend_data = [];
      var chartOption_series = [];
      // 用于存储默认不选中的配置
      var legendSelected = {};

      for (const [key, value] of Object.entries(this.realtime_data_translate)) {
       //debugger;
        if (!this.axisData.includes(key) && key != "t" && this.canConvertToNumber(value) && !this.remove_field.includes(key)) {
          legend_data.push(key);

          legendSelected[key] = false;
          const series = { name: key, type: "line", stack: 'Total', data: [] };
          chartOption_series.push(series);
        }
      }

      if (this.chartOption.series.length == 0) {
        this.chartOption.series = chartOption_series;


      }
      this.chartOption.series.map(p => {


        // 检查该系列是否在移除列表中
        if (this.remove_field.includes(p.name)) {
          return p; // 如果是需要移除的字段，不添加数据
        }

        if (this.canConvertToNumber(this.realtime_data_translate[p.name])) {
          p.data.push(this.realtime_data_translate[p.name]);
        }
      });

      if (this.InitChart) {

        // 设置图例数据和默认不选中状态
        this.chartOption.legend = {
          data: legend_data,
          selected: legendSelected  // 添加这一行，设置所有系列默认不选中
        };

        this.InitChart = false;
      }
      else {
        this.chartOption.legend.selected = {};
        this.chartOption.data = legend_data;

      }
      this.chartOption.xAxis.data.push(newVal.t);

      this.chartInstance.setOption(this.chartOption, {
        notMerge: false, // 允许合并配置（增量更新）
      });



      console.log("监听中");





    },

  },
  computed: {
    tableData() {
      if (this.realtime_data_translate == null) return [];
      const axis_set = this.axisData;
      const result = [];
      for (const [key, value] of Object.entries(this.realtime_data_translate)) {
        if (axis_set.includes(key)) {
          result.push({ axisName: key, value });
        }
      }
      return result;
    },
    tableData2() {
      if (this.realtime_data_translate == null) return [];
      const result = [];
      const axis_set = this.axisData;
      for (const [key, value] of Object.entries(this.realtime_data_translate)) {
        if (!axis_set.includes(key)) {
          result.push({ axisName: key, value });
        }
      }
      return result;
    },

  },
  beforeDestroy() {

    if (this.chartInstance) this.chartInstance = null;

    this.stopResizeTimer();

    this.disconnectMqtt();
    this.selectItem = null;
    if (this.timer) clearInterval(this.timer);
  },
  methods: {

    updateWindowHeight() {
      this.$nextTick(() => {
        const element = this.$refs.ModelWeight;
        const element_h = this.$refs.ModelH;

        if (element) {
          this.modelWeight = element.clientWidth - 50 - 100 - 20;



        }


        if (element_h) {
          this.modelheight = element_h.offsetHeight - 36 - 100;


        }


        const containerHeight = this.$refs.ModelH.clientHeight;

        console.log("高度", containerHeight);
        console.log("modelWeight", this.modelWeight);
        console.log("高度", containerHeight);

        this.totalHeightOfPopupWindow = containerHeight;
        const paddingAndMargin = 5 + 5 + 5; // 容器内边距5px + 上下间距5px + 两个表格之间的间距5px
        const firstRowHeight = (containerHeight - paddingAndMargin) * 0.5;
        const secondRowHeight = (containerHeight - paddingAndMargin) * 0.5;

        // 赋值给数据属性
        this.firstTableHeight = firstRowHeight;
        this.secondTableHeight = secondRowHeight;


      });

    },

    showData(item) {

      this.modal2 = true;

      this.machinedata = item;
      console.log(JSON.stringify(item), "设备数据");

    },
    canConvertToNumber(value) {
      return !isNaN(parseFloat(value)) && isFinite(value);
    },

    getMqttUrl() {
      const config = window.url || {};
      return config.mqtt;
    },
    initMqtt() {
      try {
        if (this.selectItem == null) return;
        const options = { clean: true, username: "", password: "" };
        var subscribeTopic = "scada_" + this.selectItem.id;
        const mqttUrl = this.getMqttUrl();
        if (this.mqttClient && this.mqttClient.connected) {
          this.mqttClient.subscribe(subscribeTopic, (err) => {
            if (!err) console.log("成功订阅主题:", subscribeTopic);
            else console.error("订阅失败:", err);
          });
          return;
        }
        this.mqttClient = mqtt.connect(mqttUrl, options);
        const self = this;
        this.mqttClient.on("connect", function () {
          console.log("MQTT（TCP）连接成功");
          self.isConnected = true;
          self.mqttClient.subscribe(subscribeTopic, (err) => {
            if (!err) console.log("成功订阅主题:", subscribeTopic);
            else console.error("订阅失败:", err);
          });
        });
        this.mqttClient.on("message", function (topic, message) {
          try {
            const messageString = new TextDecoder().decode(message);
            const messageObject = JSON.parse(messageString);
            self.realtime_data = messageObject;
            console.log("订阅数据", messageString);

          } catch (error) {
            console.error("消息解析失败:", error);
          }
        });
        this.mqttClient.on("error", function (err) {
          console.error("MQTT（TCP）连接失败：", err.message);
          self.isConnected = false;
          self.disconnectMqtt();
        });
        this.mqttClient.on("connectTimeout", function () {
          console.error("MQTT 连接超时");
          self.isConnected = false;
          self.disconnectMqtt();
        });
        this.mqttClient.on("reconnect", function () {
          console.log("正在重新连接 MQTT...");
          self.isConnected = false;
        });
        this.mqttClient.on("close", function () {
          console.log("MQTT连接已关闭");
          self.isConnected = false;
        });
      } catch (e) {
        console.error("初始化连接时出错：", e);
      }
    },
    disconnectMqtt() {
      try {
        this.realtime_data_translate = null;
        this.realtime_data = null;
        this.subscription_theme = "";
        this.chartOption.series = [];
        this.chartOption.legend.data = [];
        this.chartOption.xAxis.data = [];
        this.InitChart = true;
        this.chartInstance.setOption(this.chartOption);
        if (this.mqttClient) {
          this.mqttClient.unsubscribe("#", (err) => {
            if (err) console.error("取消订阅时出错:", err);
            else console.log("已取消所有订阅");
          });
          this.mqttClient.end(true, () => {
            console.log("MQTT连接已主动断开");
            this.mqttClient = null;
            this.isConnected = false;
          });
          this.mqttClient.removeAllListeners();
        } else {
          console.log("没有活动的MQTT连接可断开");
        }
      } catch (e) {
        console.error("断开连接时出错:", e);
      }
    },
    GetWidth(count) {






      // console.log(model_item_width, "返回父级的宽度");




      if (count === 0) return 0 + 'px';

      var width = this.modelWeight / count;
      // var width = 1008 / count;

      // console.log("返回单个的宽度", width);

      return width + 'px';




    },

    formatSeconds(seconds) {
      if (isNaN(seconds) || seconds < 0) return '0时0分钟';
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      if (hours === 0 && minutes === 0) return '0时0分钟';
      if (hours === 0) return `${minutes}分钟`;
      if (minutes === 0) return `${hours}时`;
      return `${hours}时${minutes}分钟`;
    },
    handleScroll(event) {
      const { scrollTop, clientHeight, scrollHeight } = event.target;
      if (scrollTop + clientHeight >= scrollHeight) {
        console.log("滚动到最底部");
        this.GetAdd_Overview_of_equipment_status();
      }
    },
    async get_todays_data(item) {
      var params = { id: item.id };
      await this.$axiosgher.get("iotMdc/v1/Machine/GetTodayOee", { params }).then((response) => {
        this.todayOee = response.data;
      }).catch((error) => { }).finally(() => { });
      await this.$axiosgher.get("iotMdc/v1/Machine/GetTodayYield", { params }).then((response) => {
        this.todayNumber = response.data;
      }).catch((error) => { }).finally(() => { });
    },
    async get_detailed_data(item) {
      var params = { id: item.id };
      await this.$axiosgher.get("iotMdc/v1/Machine/GetTodaySliceMap", { params }).then((response) => {
        this.map_data = response.data;
        this.$forceUpdate(); // 强制组件重新渲染
      }).catch((error) => { }).finally(() => { });
    },
    async get_real_time_alarm_information() {
      if (!this.selectItem) return;
      var params = { id: this.selectItem.id };
      await this.$axiosgher.get("iotMdc/v1/Machine/GetActAlarmInfo", { params }).then((response) => {
        this.tableData3 = response.data;
      }).catch((error) => { }).finally(() => { });
    },
    get_parameter_chinese_name() {
      this.$axiosgher.get("iotMdc/v1/Machine/GetMachineParamInfo").then((response) => {
        this.parameter_chinese_name = response.data;
      }).catch((error) => { }).finally(() => { });
    },
    async seach_details(item) {

      this.tableData = [];
      this.tableData2 = [];
      this.tableData3 = [];
      this.map_data = [];
      this.selectItem = item;
      // console.log(JSON.stringify(this.selectItem), "选择的数据");

      this.tab_click_loding = true;
      this.initMqtt();
      await this.get_detailed_data(item);
      await this.get_todays_data(item);
      this.$forceUpdate();
      this.tab_click_loding = false;
      this.modal = true;

      this.updateWindowHeight();
      this.echartsInit();


    },
    cleareModel(value) {
      console.log("关闭弹窗", value);
      if (value == false) {
        this.selectItem = null;
        this.disconnectMqtt();
      }
    },
    GetClass(name) {
      switch (name) {
        case "运行": return "green";
        case "调试": return "blue";
        case "待机": return "yellow";
        case "报警": return "red";
        case "离线": return "black";
        default: return "";
      }
    },
    GetOverview_of_equipment_status(status) {
      this.currentStatus = status; // 新增：记录当前选中状态
      var params = { size: this.size, MachineStatusName: status };
      this.MachineStatusName = status;
      this.lodins_tab = true;
      this.$axiosgher.get("iotMdc/v1/Machine/GetMachineListWithActStatus", { params }).then((response) => {
        this.data = response.data;
      }).catch((error) => { }).finally(() => {
        this.lodins_tab = false;
      });
    },
    GetAdd_Overview_of_equipment_status() {
      const beforeCount = this.data.flatMap(item => item.machineList).length;
      this.AddLoding = true;
      this.size += 5;
      const params = { size: this.size, MachineStatusName: this.MachineStatusName };
      this.$axiosgher.get("iotMdc/v1/Machine/GetMachineListWithActStatus", { params })
        .then((response) => {
          this.data = response.data;
          const afterCount = response.data.flatMap(item => item.machineList).length;
          const newCount = afterCount - beforeCount;
          if (newCount === 0) this.$Message.info('暂无更多数据！');
          else this.$Message.success(`成功加载 ${newCount} 条新数据！`);
          if (afterCount === beforeCount) this.size = afterCount;
        })
        .catch((error) => { })
        .finally(() => {
          this.AddLoding = false;
        });
    },
    GetTopDate() {
      this.$axiosgher.get("iotMdc/v1/Machine/GetMachineStatusCount").then((response) => {
        this.equipment_operation_data = response.data;
      }).catch((error) => { }).finally(() => { });
    },
    echartsInit() {
      const chartDom = this.$refs.echarts1;
      this.chartInstance = echarts.init(chartDom);
      this.chartInstance.setOption(this.chartOption);
    },
    resizeChart() {
      if (this.chartInstance) this.chartInstance.resize();
    },
    // 启动计时器
    startResizeTimer() {
      // 定时调用resize方法
      this.resizeTimer = setInterval(() => {
        if (this.chartInstance) {
          // 先清空再重置（可选，根据需求）
          // this.chart.clear();
          // 重置图表大小
          this.chartInstance.resize();
          // console.log("echarts计时器在启动中");

          // 可选：如果需要重新设置数据，可以在这里更新option
          // this.chart.setOption({...});
        }
      }, this.interval);
    },
    // 停止计时器
    stopResizeTimer() {
      console.log("销毁计时器");

      if (this.resizeTimer) {
        clearInterval(this.resizeTimer);
        this.resizeTimer = null;
      }
    }
  }
};
</script>

<style lang="less" scoped>
.tabs-header {
  width: 100%;
  // height: 400px;
  height: auto;
  display: flex;

  .tabs-header-left,
  .tabs-header-right {
    width: 50%;
    // height: 100%;
  }
}

.tabs-body {
  width: 100%;
  // height: 200px;
  height: auto;
}

.top {
  width: 100%;
  height: 80px;
  min-width: 1000px;

  .top-left {
    width: 49%;
    height: 100%;
    display: flex;
    box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    background-color: rgb(251, 251, 251);
    float: left;

    .top-left-item {
      flex: 1;
      position: relative;

      .top-left-item-circle {
        position: absolute;
        top: 50%;
        left: 22%;
        transform: translate(-50%, -50%);
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(
          90deg,
          rgb(35, 228, 171) 0%,
          rgb(35, 228, 171) 0%,
          rgb(9, 174, 233) 100%,
          rgb(9, 174, 233) 100%
        );

        .top-left-item-circle-ico {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #fff;
          font-size: 30px;
        }
      }

      .top-left-item-label {
        position: absolute;
        width: 150px;
        text-align: center;
        top: 35%;
        left: 77%;
        transform: translate(-50%, -50%);
        color: rgb(0, 121, 254);
      }

      .top-left-item-percentage {
        position: absolute;
        width: 150px;
        text-align: center;
        top: 66%;
        left: 77%;
        transform: translate(-50%, -50%);
        color: rgb(0, 121, 254);
        font-size: 28px;
      }
    }
  }
}

.data-bottom {
  width: 100%;
  height: 320px;
  // margin-top: 20px;
  margin-bottom: 30px;

  .data-bottom-left {
    width: 50px;
    height: 100%;
    background-color: #0079fe;
    color: #fff;
    text-align: center;
    float: left;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .data-bottom-right {
    width: calc(100% - 50px);
    height: 50px;
    float: left;

    .data-bottom-right-item {
      width: 100%;
      float: left;

      .flex_status {
        flex: 1;
        height: 100px;
        margin-right: 20px;

        .flex_status-item {
          width: 100%;
          height: 50%;
          color: #fff;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .flex_status-itemTwo {
          width: 100%;
          height: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
        }
      }
    }

    .label-title {
      text-align: center;
      display: inline;
      height: 50px;
      float: left;
      line-height: 50px;
    }

    .data-bottom-right-item-line {
      height: 90%;
      float: left;

      .data-bottom-right-item-line-s {
        height: 25px;
        float: left;
        display: flex;

        .reds {
          background-color: #d9001b;
          width: 0px;
        }

        .blues {
          background-color: #386bd7;
          width: 0px;
        }

        .yellows {
          background-color: #f59a23;
          width: 0px;
        }

        .blacks {
          background-color: #333333;
          width: 0px;
        }

        .greens {
          background-color: #19be6b;
          width: 0px;
        }
      }

      .data-bottom-right-item-line-hourly_output {
        margin-top: 10px;
        height: 100%;
        border-left: 1px solid black;
        border-bottom: 1px solid black;
        border-top: 1px solid black;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
  }
}

/* 核心修改：添加选中状态样式 */
.page-top {
  .page-top-item {
    transition: all 0.2s ease;
    /* 平滑过渡效果 */
  }

  /* 选中状态样式 */
  .status-active {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    /* 选中阴影 */
    transform: scale(1.02);
    /* 轻微放大 */
  }
}

.page {
  overflow-y: auto;
  float: left;

  .green {
    background-color: #19be6b;
  }

  .border_green {
    border: 2px solid #19be6b;
  }

  .green_transparent {
    background-color: #e8f8f0;
  }

  .green-color {
    color: #19be6b;
  }

  .yellow {
    background-color: #ff9900;
  }

  .border_yellow {
    border: 2px solid #ff9900;
  }

  .yellow_transparent {
    background-color: #fff5e5;
  }

  .yellow-color {
    color: #ff9900;
  }

  .red {
    background-color: red;
  }

  .border_red {
    border: 2px solid red;
  }

  .red_transparent {
    background-color: #fdece9;
  }

  .red-color {
    color: red;
  }

  .black {
    background-color: #181818;
  }

  .border_black {
    border: 2px solid #181818;
  }

  .black_transparent {
    background-color: #edeef0;
  }

  .black-color {
    color: #181818;
  }

  .blue {
    background-color: #5cadff;
  }

  .border_blue {
    border: 2px solid #5cadff;
  }

  .blue_transparent {
    background-color: #eaf3fd;
  }

  .blue-color {
    color: #5cadff;
  }

  .page-top {
    width: 100%;
    // min-width: 1316px;
    min-width: 1500px;
    margin-bottom: 20px;
    float: left;

    .page-top-item {
      width: 19%;
      height: 120px;
      min-width: 200px;
      // min-width: 320px;
      // min-width: 320px;
      float: left;
      margin-right: 1%;
      background: #ffffff;

      .page-top-item-title {
        width: 100%;
        height: 10px;
      }

      .page-top-item-body {
        width: 100%;
        height: 110px;
        display: flex;

        .page-top-item-body-left {
          width: 70%;
          height: 100%;
          position: relative;

          .page-top-item-body-left-number {
            text-align: center;
            font-weight: 700;
            font-size: 48px;
            position: absolute;
            top: 35%;
            left: 50%;
            transform: translate(-50%, -50%);
          }

          span {
            display: inline-block;
            text-align: center;
            position: absolute;
            top: 65%;
            left: 50%;
            transform: translate(-50%, -50%);
          }
        }

        .page-top-item-body-right {
          width: 30%;
          height: 100%;
          position: relative;

          .page-top-item-body-right-yuan {
            width: 75px;
            height: 75px;
            border-radius: 50%;
            position: absolute;
            top: 45%;
            left: 30%;
            transform: translate(-50%, -50%);
            display: flex;
            justify-content: center;
            align-items: center;

            .Icons {
              font-size: 30px;
            }
          }
        }
      }
    }
  }

  .page-body {
    width: 100%;
    height: auto;
    min-width: 1500px;
    position: relative;
    margin-bottom: 50px;

    .page-body-item {
      width: 100%;
      height: auto;
      float: left;
      cursor: pointer;
      min-width: 1316px;
    }

    .title {
      width: 100%;
      margin-bottom: 10px;
    }

    .page-top-item {
      width: 19%;
      height: 150px;
      min-width: 240px;
      float: left;
      margin-right: 1%;
      margin-bottom: 30px;
      background: #ffffff;

      .page-top-item-title {
        width: 100%;
        height: 40px;
        padding: 0px 20px;
        padding-right: 5px;
        line-height: 40px;
        color: #ffffff;

        .machine_name {
          width: 170px;
          float: left;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .page-top-item-body {
        width: 100%;
        height: 110px;
        display: flex;

        .page-top-item-body-left {
          width: 100%;
          height: 100%;
          position: relative;

          .page-top-item-body-left-number {
            text-align: center;
            font-weight: 700;
            font-size: 28px;
            position: absolute;
            top: 35%;
            left: 50%;
            transform: translate(-50%, -50%);
          }

          .page-top-item-body-left-div {
            width: 100%;
            position: absolute;
            top: 65%;
            left: 50%;
            transform: translate(-50%, -50%);
            display: flex;
            justify-content: center;
            align-items: center;
          }

          .page-top-item-body-left-number::after {
            margin-left: 3px;
            font-size: 16px;
            font-weight: 400;
          }
        }
      }
    }
  }
}

.page-bottom {
  width: 100%;
  height: 70px;
  position: relative;
  display: flex;
  justify-content: center;
  float: left;
}

.tableClass {
  ::v-deep .ivu-table .ivu-table-body tr:nth-child(even) td,
  ::v-deep .ivu-table .ivu-table-fixed-body tr:nth-child(even) td {
    background: none !important;
  }
}

.gtt {
  height: 150px;
  width: 1008px;
  float: left;
}

.info-row {
  display: flex;
  align-items: center;
  padding: 10px 0;
  // border-bottom: 1px solid #ebeef5;
}

.label {
  width: 100px;
  text-align: right;
  margin-right: 15px;
  color: #606266;
  font-weight: 500;
}

.value {
  flex: 1;
  color: #303133;
  font-size: 14px;
}

.titles {
  width: 100%;
  font-size: 20px;
  margin-bottom: 5px;
  font-weight: 700;
}
</style>