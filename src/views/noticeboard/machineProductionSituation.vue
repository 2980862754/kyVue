<template>

  <div class="dashboard-container">
    <a-row class="dashboard-header">
      <a-col
        :span="24"
        class="header__title"
      >
        {{ boardTitle }}
      </a-col>
      <div class="header__group-time">
        <div class="">{{globaltimestr}}</div>
        <div class="">{{showDate}}</div>
      </div>
      <div class="header__group-time">
        <img
          @click="setting"
          src="../../static/dynamic-screen/settings.svg"
          alt="设置按钮"
        />
      </div>
    </a-row>
    <a-row class="main_row">
      <a-col
        :span="8"
        class="main_row_box"
      >
        <div
          class="main_row_box_bar"
          ref="chartDeviceState"
        ></div>
      </a-col>
      <a-col
        :span="8"
        class="main_row_box"
      >
        <a-carousel
          autoplay
          :dots="true"
          :autoplay-speed="10000"
          :afterChange="afterChange"
        >
          <div
            class="main_row_box_bar"
            ref="chartDeviceStatus"
          ></div>
        </a-carousel>
      </a-col>
      <a-col
        :span="8"
        class="main_row_box"
      >
        <div
          class="main_row_box_bar"
          ref="chartDeviceCount"
        ></div>
      </a-col>
    </a-row>
    <a-row class="main_row_middle">
      <a-col
        :span="24"
        class="main_row_box_middle"
      >
        <VueSeamlessScroll
          style="display: flex;flex-direction: column;"
          :key="middleScrollKey"
          :data="realDeviceDataList"
          :class-option="optionMiddleScroll"
        >
          <div class="scroll-container1">
            <div
              class="main_row_box_div_child"
              v-for="item in realDeviceDataList"
              :key="item.Key"
            >
              <a-row class="main_row_box_div_child_head">
                <a-col
                  :span="24"
                  style="display: flex;justify-content: center;align-items: center;"
                >
                  <div style="margin-left: 1.5%;font-size:calc(100vh/50.5) ;">{{item.Title}}</div>
                  <a-tag
                    style="margin-left: auto;height: calc(100vh/34.5);width: calc(100vw/40.5);
                    font-size: calc(100vh/60.5);display: inline-flex; justify-content: center; align-items: center;"
                    :color="item.ConnectState === '正常' ? '#87d068' : '#DEDEDE'"
                  >{{item.ConnectState==="正常"?"联机":"离线"}}</a-tag>
                </a-col>
              </a-row>
              <a-row class="main_row_box_div_child_body">
                <!--设备数据-->
                <a-col
                  :span="14"
                  style="border-bottom-left-radius: 5px;"
                >
                  <div
                    v-if="item.Pos"
                    class="main_row_box_div_child_body_text"
                  >实时位置：{{formatPos(item.Pos)}}</div>
                  <div class="main_row_box_div_child_body_text">连接状态：{{item.ConnectState}}</div>
                  <div class="main_row_box_div_child_body_text">运行状态：{{item.RunningState}}</div>
                  <div
                    class="main_row_box_div_child_body_text"
                    v-for="extraParm in item.ExtraParms"
                    :key="extraParm.Key"
                  >{{extraParm.Name}}：{{extraParm.Value}} {{extraParm.Unit}}</div>
                </a-col>
                <!--设备图片-->
                <a-col :span="10">
                  <div :style="{
                    height:'100%',
                    width:'100%',
                    
                    backgroundColor: 'green',
                    marginLeft:'-5%',
                    backgroundImage: `url(${backgroundImage})`, 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center'
                  }"></div>
                </a-col>
              </a-row>
            </div>
          </div>
        </VueSeamlessScroll>
      </a-col>
    </a-row>
    <a-row
      class="main_row"
      style="overflow: hidden;"
    >
      <a-col
        :span="12"
        class="main_row_box"
      >
        <div class="board_bottom_left">
          <a-row class="board_bottom_left_title">
            <a-col
              :span="24"
              style="font-size: calc(100vh/50.5);"
            >实时报警信息</a-col>
          </a-row>
          <a-row style="border-bottom: 0.1px solid  #284470;height: 8%;">
            <a-col
              class="board_bottom_body_title"
              :span="6"
            >设备编号</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="6"
            >报警号</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="6"
            >报警信息</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="6"
            >持续时长</a-col>
          </a-row>
          <a-row style="height: 74%;">
            <vue-seamless-scroll
              :data="alarmInfos"
              :key="alarmKey"
              class="board_bottom_body_content"
              :class-option="optionSettingLeft"
              style="width: 100%;height: 100%;overflow: hidden;"
            >
              <a-row
                v-for="(item,index) in alarmInfos"
                :key="index"
              >
                <a-col
                  class="board_bottom_body_content_col"
                  :span="6"
                >{{item.MachineTitle}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="6"
                >{{item.AlarmNo}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="6"
                >{{item.AlarmMsg}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="6"
                >{{item.Duration}}</a-col>
              </a-row>
            </vue-seamless-scroll>
          </a-row>
        </div>

      </a-col>
      <a-col
        :span="12"
        class="main_row_box"
      >
        <div class="board_bottom_left">
          <a-row class="board_bottom_left_title">
            <a-col
              :span="24"
              style="font-size: calc(100vh/50.5);"
            >实时刀具寿命信息</a-col>
          </a-row>
          <a-row style="border-bottom: 0.1px solid  #284470;height: 8%;">
            <a-col
              class="board_bottom_body_title"
              :span="4"
            >设备编号</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="4"
            >刀具号</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="3"
            >额定寿命</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="3"
            >使用寿命</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="3"
            >剩余寿命</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="3"
            >刀具长度</a-col>
            <a-col
              class="board_bottom_body_title"
              :span="3"
            >刀具半径</a-col>
          </a-row>
          <a-row style="height: 74%;">
            <vue-seamless-scroll
              :data="toolLifeInfos"
              :key="toolLifeKey"
              class="board_bottom_body_content"
              :class-option="optionSettingRight"
              style="width: 100%;height: 100%;overflow: hidden;"
            >
              <a-row
                v-for="(item,index) in toolLifeInfos"
                :key="index"
              >
                <a-col
                  class="board_bottom_body_content_col"
                  :span="4"
                >{{item.MachineTitle}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="4"
                >{{item.ToolNo}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="3"
                >{{item.ToolSetLife}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="3"
                >{{item.ToolUseLife}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="3"
                >{{Number(item.ToolSetLife)-Number(item.ToolUseLife)}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="3"
                >{{item.ToolLength}}</a-col>
                <a-col
                  class="board_bottom_body_content_col"
                  :span="3"
                >{{item.ToolRaduis}}</a-col>
              </a-row>
            </vue-seamless-scroll>
          </a-row>
        </div>

      </a-col>
    </a-row>
  </div>

  <a-modal
    v-model:open="settingVisible"
    title="产线选择"
    okText="确定"
    cancelText="取消"
    @ok="SureSelect"
  >

    <div>
      <a-tree-select
        tree-data-simple-mode
        allowClear
        style="width: 100%; height: 24px; font-size: 12px; padding: 2px 6px;"
        size="small"
        :tree-data="LineCodes"
        :dropdownStyle="{ maxHeight: '120px', overflow: 'auto', fontSize: '12px' }"
        placeholder="选择产线"
        @change="selectLineCode"
      />
    </div>
  </a-modal>
</template>
<script lang="ts" setup>
import * as echarts from "echarts";
import VueSeamlessScroll from "vue-seamless-scroll/src";
import { reactive, ref, onMounted, onUnmounted, Ref } from "vue";
import axiosgher from "../../axios/axiosgher";
import { valueEquals } from "element-plus";

type EChartsOption = echarts.EChartsOption;

const backgroundImage = ref<string>(
  new URL("@/static/cnc/siemens.png", import.meta.url).href
);

//#region头部
const intervalTime = ref<number>(60000 * 5);
const boardTitle = ref<string>("设备状态监控看板");
const globaltimestr = ref<string>("14:30:25");
const showDate = ref<string>("2025-06-17 星期二");

const timerDateInteral = setInterval(() => {
  const now = new Date();
  globaltimestr.value = now.toLocaleTimeString("zh-CN", { hour12: false });
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const weekday = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
  ][now.getDay()];
  showDate.value = `${y}-${m}-${d} ${weekday}`;
}, 1000);
const timerMain = setInterval(() => {
  tick();
}, intervalTime.value);

const tick = async () => {
  GetMachineScadaInfo();
  getDeviceStateBarData(); //获取饼状图数据
  getDeviceLineStatus(); //获取设备数据
  getDeviceAlStatus(); //获取报警信息
  getDeviceToolLifeInfos(); //获取刀具寿命
  initDeviceCountLine(); //获取7天产量
};

onUnmounted(() => {
  clearInterval(timerDateInteral);
  clearInterval(timerMain);
});

enum CalculateSizeType {
  None,
  Height,
  Width,
}

function calculateFontSize(size: number, type: CalculateSizeType) {
  if (type === CalculateSizeType.Height) {
    //高度
    const vh = window.innerHeight;
    const calculatedSize = vh / size;
    return calculatedSize;
  } else if (type === CalculateSizeType.Width) {
    //宽度
    const vw = window.innerWidth;
    const calculatedSize = vw / size;
    return calculatedSize;
  } else return size;
}

//#endregion

//#region 第一行-第一个（设备在线离线）
class ChartDeviceInfo {
  Total: number = 20;
  Running: number = 11;
  Free: number = 1;
  Debug: number = 2;

  Alarm: number = 3;
  Close: number = 3;
  LegendFontSize: number = calculateFontSize(70.2, CalculateSizeType.Height);
  LegendItemWidth: number = calculateFontSize(70.2, CalculateSizeType.Width);
  LegendItemHight: number = calculateFontSize(70.2, CalculateSizeType.Height);
  TitleFontSize: number = calculateFontSize(50.2, CalculateSizeType.Height);
  TitleSubFontSize: number = calculateFontSize(70.2, CalculateSizeType.Height);
}
const chartDeviceState: Ref<HTMLDivElement | null> = ref(null);
const chartDeviceData: ChartDeviceInfo = reactive(new ChartDeviceInfo());
function initDeviceStateBar() {
  if (chartDeviceState.value) {
    const chart = echarts.init(chartDeviceState.value);
    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: "item",
      },
      title: {
        text: "设备状态分布",
        subtext: `共计${chartDeviceData.Total}台`,
        right: "5%",
        top: "45%",
        textStyle: {
          color: "#fff",
          fontSize: chartDeviceData.TitleFontSize,
        },
        subtextStyle: {
          color: "#fff",
          fontSize: chartDeviceData.TitleSubFontSize,
        },
      },
      legend: {
        top: "25%",
        left: "5%",
        orient: "vertical",
        itemWidth: chartDeviceData.LegendItemWidth,
        itemHeight: chartDeviceData.LegendItemHight,
        textStyle: {
          color: "#fff",
          fontSize: chartDeviceData.LegendFontSize,
        },
      },
      color: ["#91cc75", "#fac858", "#5470c6", "#ee6666", "#DEDEDE"],
      series: [
        {
          name: "Access From",
          type: "pie",
          radius: ["40%", "70%"],
          avoidLabelOverlap: false,
          padAngle: 5,
          itemStyle: {
            borderRadius: 10,
          },
          label: {
            position: "inside",
            formatter: "{c}",
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 40,
              fontWeight: "bold",
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            { value: chartDeviceData.Running, name: "运行" },
            { value: chartDeviceData.Free, name: "空闲" },
            { value: chartDeviceData.Debug, name: "调试" },
            { value: chartDeviceData.Alarm, name: "报警" },
            { value: chartDeviceData.Close, name: "关机" },
          ],
        },
      ],
    };
    chart.setOption(option);
  }
}
function getDeviceStateBarData() {
  axiosgher
    .post("iotMdc/v1/MachineStatistics/GetMachineStatusCount", [
      getLineCondition(),
    ])
    .then((response) => {
      chartDeviceData.Running = response.data.runningCount;
      chartDeviceData.Debug = response.data.debugCount;
      chartDeviceData.Free = response.data.idleCount;
      chartDeviceData.Alarm = response.data.alarmCount;
      chartDeviceData.Close = response.data.offlineCount;
      chartDeviceData.Total =
        chartDeviceData.Running +
        chartDeviceData.Debug +
        chartDeviceData.Free +
        chartDeviceData.Alarm +
        chartDeviceData.Close;
      initDeviceStateBar(); //初始化饼状图
    })
    .catch((error) => {})
    .finally(() => {});
}

//#endregion

//#region第一行-第二个（设备切片图）

const afterChange = (current) => {
  getDeviceRealStatus();
};

function getStateColor(state: number) {
  // 调整颜色顺序，确保与状态的对应关系：运行（绿）、调试（蓝）、空闲（黄）、关机（灰）、报警（红）
  //   color: ["#03DD82", "#5B8FF9", "#FFA33C", "#DEDEDE", "#FF1938"],
  switch (state) {
    default:
      return { color: "#DEDEDE", text: "关机" };
    case 1:
      return { color: "#03DD82", text: "运行" };
    case 3:
      return { color: "#FFA33C", text: "空闲" };
    case 4:
      return { color: "#FF1938", text: "报警" };
    case 2:
      return { color: "#5B8FF9", text: "调试" };
  }
}

function getFormattedTimeRange() {
  // const eightDaysAgo = new Date(); // 获取当前时间
  // const now = new Date(eightDaysAgo); // 创建一个新的 Date 对象，避免修改原始对象
  // now.setDate(now.getDate() - 8);
  // const currentHour = now.getHours(); // 获取当前小时

  const now = new Date(); // 获取当前时间
  const currentHour = now.getHours(); // 获取当前小时

  // 定义时间范围
  let start, end;

  // 判断当前时间是否在早上8点到晚上8点之间
  if (currentHour >= 8 && currentHour < 20) {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0); // 早上8点
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 0, 0); // 晚上8点
  } else {
    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      20,
      0,
      0
    ); // 晚上8点
    end = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      8,
      0,
      0
    ); // 第二天早上8点
  }

  // 格式化日期时间
  function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  return {
    start: formatDate(start),
    end: formatDate(end),
  };
}

function getDeviceRealStatus() {
  const localIndex = deviceRealStatus.SerialIndex;
  const lastIndex = localIndex + 7;
  let startIndex = 0;
  let endIndex = 1;
  if (lastIndex <= deviceMids.value.length) {
    startIndex = localIndex;
    endIndex = lastIndex;
    deviceRealStatus.SerialIndex = lastIndex;
  } else if (
    lastIndex > deviceMids.value.length &&
    deviceMids.value.length > localIndex
  ) {
    startIndex = localIndex;
    endIndex = deviceMids.value.length;
    deviceRealStatus.SerialIndex = endIndex;
  } else {
    startIndex = 0;
    endIndex = 7;
    deviceRealStatus.SerialIndex = endIndex;
  }

  let request = [];
  const { start, end } = getFormattedTimeRange();

  for (let i = startIndex; i < endIndex; i++) {
    const timeChartInfo = new TimeChartDataInfo();

    timeChartInfo.endDate = end;
    timeChartInfo.startDate = start;
    timeChartInfo.id = deviceMids.value[i];
    if (deviceMids.value[i] && deviceMids.value[i] != 0)
      request.push(timeChartInfo);
  }

  axiosgher
    .post("iotMdc/v1/Machine/GetMachineTimeSliceAndLineChartDatas", request)
    .then((response) => {
      console.log(response.data, 677);
      //设置产线名称
      if (response.data) {
        deviceRealStatus.YAxis = [];
        deviceRealStatus.SeriesDatas.length = 0;

        Object.keys(response.data)?.forEach((key, index) => {
          deviceRealStatus.YAxis.push(response.data[key].machine.machineSn);
          response.data[key].stateTimeSliceInfo.timeSliceData?.forEach(
            (item) => {
              const { color, text } = getStateColor(item.workStatus);
              const data = {
                value: [
                  index,
                  new Date(item.startDate),
                  new Date(item.endDate),
                  text,
                ],
                itemStyle: { color: color },
              };

              deviceRealStatus.SeriesDatas.push(data);
            }
          );
        });
      } else {
        deviceRealStatus.YAxis = [];
        deviceRealStatus.SeriesDatas.length = 0;
      }
      initDeviceStatus();
    })
    .catch((error) => {
      deviceRealStatus.SeriesDatas = [];
    })
    .finally(() => {});
}

class DeviceStatusInfo {
  Title: string = "设备实时状态切片";
  TitleFontSize: number = calculateFontSize(50.2, CalculateSizeType.Height);
  LegendFontSize: number = calculateFontSize(70.2, CalculateSizeType.Height);
  LegendItemHight: number = calculateFontSize(70.2, CalculateSizeType.Height);
  LegendItemWidth: number = calculateFontSize(70.2, CalculateSizeType.Width);
  YAxis: Array<string> = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  AxisFontSize: number = calculateFontSize(70.2, CalculateSizeType.Height);
  XAixsMax: number = 24 * 3600;
  XAixsMin: number = 0;
  XAixsInterval: number = 3600 * 2;
  SerialIndex: number = 0;
  SeriesDatas: echarts.SeriesOption[] = reactive([
    {
      value: [
        0,
        new Date("2025-07-22 00:00:00"),
        new Date("2025-07-22 07:32:42"),
        "关机",
      ],
      itemStyle: { color: "#DEDEDE" },
    },
    {
      value: [
        1,
        new Date("2025-07-22 00:00:00"),
        new Date("2025-07-22 07:32:42"),
        "运行",
      ],
      itemStyle: { color: "#03DD82" },
    },
  ]);
}

const chartDeviceStatus: Ref<HTMLDivElement | null> = ref(null);
const deviceRealStatus: DeviceStatusInfo = reactive(new DeviceStatusInfo());
function initDeviceStatus() {
  if (chartDeviceStatus.value) {
    const chart = echarts.init(chartDeviceStatus.value);
    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: "item",
        formatter: function (params) {
          return `${params.name}: ${new Date(
            params.value[1]
          ).toLocaleDateString()} - ${new Date(
            params.value[2]
          ).toLocaleDateString()}`;
        },
      },
      title: {
        text: deviceRealStatus.Title,
        top: 5,
        left: 5,
        textStyle: {
          color: "#fff",
          fontSize: deviceRealStatus.TitleFontSize,
        },
      },
      legend: {
        top: 25,
        itemHeight: deviceRealStatus.LegendItemHight,
        itemWidth: deviceRealStatus.LegendItemWidth,
        data: ["关机", "运行", "调试", "空闲", "报警"],
        textStyle: {
          color: "#fff",
          fontSize: deviceRealStatus.LegendFontSize,
        },
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "3%",
        containLabel: true,
      },
      xAxis: {
        type: "time",
        axisLine: { lineStyle: { color: "#C5E5EC" } },
        axisLabel: {
          fontSize: deviceRealStatus.AxisFontSize,
        },
        splitLine: {
          show: false,
        },
      },
      yAxis: {
        type: "category",
        data: deviceRealStatus.YAxis,
        axisLabel: {
          fontSize: deviceRealStatus.AxisFontSize,
        },
        axisLine: { lineStyle: { color: "#C5E5EC" } },
      },
      series: [
        {
          name: "运行",
          type: "custom",
          renderItem: function (params, api) {
            var categoryIndex = api.value(0);
            var start = api.coord([api.value(1), categoryIndex]);
            var end = api.coord([api.value(2), categoryIndex]);
            var height = api.size([0, 1])[1] * 0.6;
            return {
              type: "rect",
              shape: {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height,
              },
              style: api.style({
                fill: "#03DD82",
              }),
            };
          },
          encode: {
            x: [1, 2],
            y: 0,
          },
          itemStyle: {
            color: "#03DD82", // 设置整个系列的颜色
          },
          data: deviceRealStatus.SeriesDatas.filter(
            (item) => item["value"][3] === "运行"
          ),
        },
        {
          name: "空闲",
          type: "custom",
          renderItem: function (params, api) {
            var categoryIndex = api.value(0);
            var start = api.coord([api.value(1), categoryIndex]);
            var end = api.coord([api.value(2), categoryIndex]);
            var height = api.size([0, 1])[1] * 0.6;
            return {
              type: "rect",
              shape: {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height,
              },
              style: api.style({
                fill: "#FFA33C",
              }),
            };
          },
          encode: {
            x: [1, 2],
            y: 0,
          },
          itemStyle: {
            color: "#FFA33C", // 设置整个系列的颜色
          },
          data: deviceRealStatus.SeriesDatas.filter(
            (item) => item["value"][3] === "空闲"
          ),
        },
        {
          name: "报警",
          type: "custom",
          renderItem: function (params, api) {
            var categoryIndex = api.value(0);
            var start = api.coord([api.value(1), categoryIndex]);
            var end = api.coord([api.value(2), categoryIndex]);
            var height = api.size([0, 1])[1] * 0.6;
            return {
              type: "rect",
              shape: {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height,
              },
              style: api.style({
                fill: "#FF1938",
              }),
            };
          },
          encode: {
            x: [1, 2],
            y: 0,
          },
          itemStyle: {
            color: "#FF1938", // 设置整个系列的颜色
          },
          data: deviceRealStatus.SeriesDatas.filter(
            (item) => item["value"][3] === "报警"
          ),
        },
        {
          name: "调试",
          type: "custom",
          renderItem: function (params, api) {
            var categoryIndex = api.value(0);
            var start = api.coord([api.value(1), categoryIndex]);
            var end = api.coord([api.value(2), categoryIndex]);
            var height = api.size([0, 1])[1] * 0.6;
            return {
              type: "rect",
              shape: {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height,
              },
              style: api.style({
                fill: "#5B8FF9",
              }),
            };
          },
          encode: {
            x: [1, 2],
            y: 0,
          },
          itemStyle: {
            color: "#5B8FF9", // 设置整个系列的颜色
          },
          data: deviceRealStatus.SeriesDatas.filter(
            (item) => item["value"][3] === "调试"
          ),
        },
        {
          name: "关机",
          type: "custom",
          renderItem: function (params, api) {
            var categoryIndex = api.value(0);
            var start = api.coord([api.value(1), categoryIndex]);
            var end = api.coord([api.value(2), categoryIndex]);
            var height = api.size([0, 1])[1] * 0.6;
            return {
              type: "rect",
              shape: {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height,
              },
              style: api.style({
                fill: "#DEDEDE",
              }),
            };
          },
          encode: {
            x: [1, 2],
            y: 0,
          },
          itemStyle: {
            color: "#DEDEDE", // 设置整个系列的颜色
          },
          data: deviceRealStatus.SeriesDatas.filter(
            (item) => item["value"][3] === "关机"
          ),
        },
      ],
    };
    chart.setOption(option);
  }
}
//#endregion

//#region第一行-第三个-近7天产量
class DeviceCountInfo {
  Title: string = "近7天产量分析";
  TitleFontSize: number = calculateFontSize(50.2, CalculateSizeType.Height);
  AxisFontSize: number = calculateFontSize(90.2, CalculateSizeType.Height);
  XAxis: Array<string> = ["Mon", "Tue", "Wed", "Thu", "前天", "昨天", "今天"];
  YAxis: Array<number> = [150, 230, 224, 218, 135, 147, 260];
}

const deviceCountInfos: DeviceCountInfo = reactive(new DeviceCountInfo());

const chartDeviceCount: Ref<HTMLDivElement | null> = ref(null);

function getPrevious7Days() {
  const result = [];
  const today = new Date(); // 获取当前日期
  today.setHours(0, 0, 0, 0); // 清除时间部分，只保留日期

  for (let i = 0; i < 7; i++) {
    const date = new Date(today.getTime() - i * 24 * 3600 * 1000); // 获取前 i 天的日期
    const month = String(date.getMonth() + 1).padStart(2, "0"); // 获取月份，加1是因为getMonth()返回的是从0开始的
    const day = String(date.getDate()).padStart(2, "0"); // 获取日期
    result.push(`${month}月${day}日`); // 格式化为“月日”形式
  }

  return result.reverse();
}

async function getDeviceSevenCount() {
  deviceCountInfos.YAxis = [1, 1, 0, 0, 0, 0, 0];
  const code =
    LineCode.value?.locationCode == undefined
      ? ""
      : LineCode.value?.locationCode;
  await axiosgher
    .get(`iotMdc/v1/Production/GetWeeklyYield?code='${code}'`)
    .then((response) => {
      if (response.data) {
        deviceCountInfos.YAxis = response.data;
      } else deviceCountInfos.YAxis = [];
    })
    .catch((error) => {
      deviceCountInfos.YAxis = [];
    })
    .finally(() => {});
}

const settingVisible = ref(false);
const setting = () => {
  settingVisible.value = true;
};

//
async function initDeviceCountLine() {
  deviceCountInfos.XAxis = getPrevious7Days();
  await getDeviceSevenCount();
  if (chartDeviceCount.value) {
    const chart = echarts.init(chartDeviceCount.value);
    const option: echarts.EChartsOption = {
      title: {
        text: deviceCountInfos.Title,
        left: "5",
        top: "5",
        textStyle: {
          color: "#fff",
          fontSize: deviceCountInfos.TitleFontSize,
        },
      },
      color: "#5c5c",
      xAxis: {
        type: "category",
        data: deviceCountInfos.XAxis,
        axisLabel: {
          fontSize: deviceCountInfos.AxisFontSize,
        },
        axisLine: {
          lineStyle: {
            color: "#fff", // X 轴的颜色改为白色
          },
        },
      },
      grid: {
        bottom: 30,
      },
      yAxis: {
        type: "value",
        name: "单位：个", // 在 X 轴末端显示单位
        axisLine: {
          show: true, // 显示 Y 轴的坐标线
          lineStyle: {
            color: "#fff", // Y 轴坐标线颜色设置为白色
          },
        },
        axisLabel: {
          fontSize: deviceCountInfos.AxisFontSize,
        },
        splitLine: {
          show: false, // 显示 Y 轴的网格线
        },
      },
      series: [
        {
          data: deviceCountInfos.YAxis,
          type: "line",
          label: {
            color: "#5c5c", // 标签字体颜色
            show: true, // 显示标签
            position: "top", // 标签位置在数据点的上方
            formatter: function (params) {
              return params.value.toString();
            },
            fontSize: deviceCountInfos.AxisFontSize,
          },
        },
      ],
    };
    chart.setOption(option);
  }
}
//#endregion

//#region第二行

function getDeviceLineStatus() {
  axiosgher
    .post("iotMdc/v1/MachineStatistics/GetMachineListWithActStatusV2", [
      getLineCondition(),
    ])
    .then((response) => {
      if (response.data && response.data?.length > 0) {
        //设置产线名称
        boardTitle.value = response.data[0].machineLocationNode;
        realDeviceDataList.length = 0;
        response.data[0].machineList?.forEach((item, index) => {
          const data = new RealDeviceInfo();
          data.Key = item.id;
          data.ConnectState =
            item.statusTypeCode === "Offline" ? "离线" : "正常";
          data.Title = item.machineName;
          // data.Title = item.machineSn;
          data.RunningState = item.statusTypeName;
          data.ExtraParms = [];
          data.Pos = null;
          if (item.position) {
            data.Pos = {};
            if ("xpos" in item.position) data.Pos["X"] = item.position["xpos"];
            if ("ypos" in item.position) data.Pos["Y"] = item.position["ypos"];
            if ("zpos" in item.position) data.Pos["Z"] = item.position["zpos"];
          }
          if (item.spindleSpeed) {
            data.ExtraParms.push({
              Key: index + 100,
              Name: "主轴转速",
              Value: item.spindleSpeed,
              Unit: "mm/min",
            });
          }
          if (item.spindleRate) {
            data.ExtraParms.push({
              Key: index + 101,
              Name: "主轴倍率",
              Value: item.spindleRate,
              Unit: "%",
            });
          }
          if (item.feedRate) {
            data.ExtraParms.push({
              Key: index + 102,
              Name: "进给倍率",
              Value: item.feedRate,
              Unit: "%",
            });
          }
          if (item.feedSpeed) {
            data.ExtraParms.push({
              Key: index + 103,
              Name: "进给值",
              Value: item.feedSpeed,
              Unit: "mm/min",
            });
          }

          realDeviceDataList.push(data);
        });

        //设置设备实时状态
        getDeviceRealStatus(); //获取设备的切片数据，保证deviceMids有值后渲染
      } else realDeviceDataList.length = 0;

      if (middleScrollKey.value >= 10000) middleScrollKey.value = 0;
      else middleScrollKey.value++; //让滚动条重新渲染
    })
    .catch((error) => {
      realDeviceDataList.length = 0;
    })
    .finally(() => {});
}

function GetLineCodeInfo() {
  axiosgher
    .get("iotMdc/v1/MachineLocation/GetTreeListTwo")
    .then((response) => {
      //设置产线名称
      if (response.data) {
        LineCodes.value = response.data;
      }
    })
    .catch((error) => {})
    .finally(() => {});
}
const selectLineCode = (e) => {
  LineCode.value = findTreeItemById(LineCodes.value, e);
};

function findTreeItemById(tree, id) {
  for (const item of tree) {
    if (item.id == id) {
      return item; // 如果当前项的 id 匹配，返回该项
    }
    if (item.children && item.children.length > 0) {
      const result = findTreeItemById(item.children, id); // 递归查找子节点
      if (result) {
        return result; // 如果在子节点中找到，返回结果
      }
    }
  }
  return null; // 如果遍历完所有节点都没找到，返回 null
}
const LineCode = ref(null);
const LineCodes = ref<any[]>([]);
const SureSelect = () => {
  try {
    tick();
  } catch {
  } finally {
    settingVisible.value = false;
  }
};

function getLineCondition() {
  if (LineCode.value) {
    return {
      desc: true,
      name: "MachineLocationId",
      orderBy: true,
      type: "value",
      value: LineCode.value.id,
    };
  }
}

//
function GetMachineScadaInfo() {
  deviceMids.value = [];
  axiosgher
    .post("iotMdc/v1/MachineStatistics/GetMachineScadaInfo?scadaType=Cnc", [
      getLineCondition(),
    ])
    .then((response) => {
      //设置产线名称
      if (response.data) {
        response.data?.forEach((item) => {
          deviceMids.value.push(item.daqMid);
        });
      }
    })
    .catch((error) => {})
    .finally(() => {});
}

const formatPos = (pos: Record<string, number>) => {
  return Object.entries(pos)
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ");
};

const optionMiddleScroll = {
  direction: 2, // 0 垂直 1 向上 2 向左 3 向右
  limitMoveNum: 2, // 少于 2 条不滚动
  hoverStop: false,
  openWatch: true,
  singleWidth: 0, // 0 表示自动平均宽度
  waitTime: 1000, // 停顿时间，按需改
};

interface ExtraParmInfo {
  Key: number;
  Name: string;
  Value: string;
  Unit: string;
}

class RealDeviceInfo {
  Key: number = 1;
  Title: string = "CK6163-机床2";
  Pos: Record<string, number> = { X: 0, Z: 0 };
  ConnectState: string = "正常";
  RunningState: string = "待机";
  ExtraParms: ExtraParmInfo[] = [
    {
      Key: 1,
      Name: "主轴负载",
      Value: "0",
      Unit: "r/mm",
    },
  ];
}

const realDeviceDataList = reactive<RealDeviceInfo[]>([]);
const middleScrollKey = ref<number>(0);

//#endregion

//#region第三行-实时报警信息
class AlarmInfo {
  MachineTitle: string = "test";
  AlarmNo: string = "1";
  AlarmMsg: string = "test";
  Duration: string = "00时00分00秒";
}

const alarmInfos: AlarmInfo[] = reactive([new AlarmInfo()]);
const alarmKey = ref<number>(0);
const optionSettingLeft = {
  step: 0.5,
  limitMoveNum: 2,
  hoverStop: true,
  direction: 1,
  openWatch: true,
  singleHeight: 0,
  waitTime: 1000,
};

//得到设备报警状态
function getDeviceAlStatus() {
  axiosgher
    .post("iotMdc/v1/MachineStatistics/GetAllActAlarmInfo", [
      getLineCondition(),
    ])
    .then((response) => {
      alarmInfos.length = 0;
      response.data?.forEach((device) => {
        alarmInfos.push({
          MachineTitle: getDeviceShowName(device.machineSn),
          AlarmMsg: getDeviceShowName(device.alarmInformation.alarmMessage, 20),
          AlarmNo: getDeviceShowName(device.alarmInformation.alarmNo),
          Duration: device.duration,
        });
      });
      if (alarmKey.value >= 10000) alarmKey.value = 0;
      else alarmKey.value++;
    })
    .catch((error) => {
      alarmInfos.length = 0;
    })
    .finally(() => {});
}
//#endregion

//#region第二行-寿命信息

function getDeviceShowName(name, max = 10) {
  if (name.length >= max) {
    return name.slice(0, max) + "...";
  }
  return name;
}

class ToolLifeInfo {
  MachineTitle: string = "test";
  ToolNo: string = "1";
  ToolUseLife: string = "20";
  ToolSetLife: string = "140";
  ToolLength: number = 100.4;
  ToolRaduis: number = 200.001;
}

function getDeviceToolLifeInfos() {
  axiosgher
    .post("iotMdc/v1/MachineStatistics/GetAllActToolLifeInfo", [
      getLineCondition(),
    ])
    .then((response) => {
      toolLifeInfos.length = 0;
      response.data?.forEach((item) => {
        toolLifeInfos.push({
          MachineTitle: item.machineSn,
          ToolNo: item.toolName,
          ToolLength: item.toolLen,
          ToolRaduis: item.toolRadius,
          ToolSetLife: item.toolRateLife,
          ToolUseLife: item.toolRealLife,
        });
      });
      if (toolLifeKey.value >= 10000) toolLifeKey.value = 0;
      else toolLifeKey.value++;
    })
    .catch((error) => {
      toolLifeInfos.length = 0;
    })
    .finally(() => {});
}

const toolLifeInfos: ToolLifeInfo[] = reactive([new ToolLifeInfo()]);
const toolLifeKey = ref<number>(0);

const optionSettingRight = {
  step: 0.5,
  limitMoveNum: 5,
  hoverStop: false,
  direction: 1,
  openWatch: true,
  singleHeight: 0,
  waitTime: 1000,
};

//#endregion

//#region全局
const deviceMids = ref<Array<number>>();

class TimeChartDataInfo {
  startDate: string;
  endDate: string;
  id: number;
  scadaCodeList = [];
}

onMounted(() => {
  GetLineCodeInfo();
  tick();
});
//#endregion
</script>

<style lang="less" scoped>
:deep(.slick-slide > div) {
  width: 100%; /* 宽度填满父元素 */
  height: 30vh; /* 高度填满父元素 */
}
@import "../../style/machineProductionSituation.less";
</style>
