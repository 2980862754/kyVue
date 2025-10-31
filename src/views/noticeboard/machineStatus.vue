<template>
  <!-- 设备状态看板 -->
  <div class="dashboard-container">
    <div class="dashboard-header">
      <canvas
        class="header__logo"
        id="logoCanvas"
        width="250"
        height="100"
      ></canvas>
      <!-- <img
        class="header__logo"
        :src="logo"
        alt="系统logo"
      /> -->
      <span class="header__title">{{ title }}</span>
      <div class="header__group">
        <div class="header__group-icons">
          <!-- <img src="../../static/dynamic-screen/settingcarousel.svg" @click="settingCarousel()"
                        v-if="title" /> -->
          <img
            @click="back"
            src="../../static/dynamic-screen/quit.svg"
            alt="退出按钮"
          />
        </div>
        <div class="header__group-icons">
          <img
            @click="setting"
            src="../../static/dynamic-screen/settings.svg"
            alt="设置按钮"
          />
        </div>
        <div class="header__group-time">
          <p class="header__group-time-top">{{showDate+ globaltimestr }}</p>
          <!-- <p class="header__group-time-foot">{{ showDate +globaltimestr}}</p> -->
        </div>
      </div>
    </div>
    <div class="dashboard-main">
      <div class="main__left">
        <div class="left__item mb-24">
          <div class="left__item-title">今日设备报警时长TOP5</div>
          <div class="left__item-box">
            <div
              class="h-100"
              ref="chartRef"
            ></div>
          </div>
        </div>
        <div class="left__item mb-24">
          <div class="left__item-title">本班次设备状态分布</div>
          <div class="left__item-box">
            <div
              class="h-100"
              ref="charts4"
            ></div>
          </div>
        </div>
        <div class="left__item">
          <div class="left__item-title">数控机床当前班次稼动率</div>
          <div class="left__item-box">
            <div
              class="h-100"
              ref="charts2"
            ></div>
          </div>
        </div>
      </div>
      <div class="main__center">
        <div class="center__top mb-24">
          <div class="center__summary">
            <div class="center__status">
              <img
                src="../../static/dynamic-screen/run.svg"
                alt="运行状态图标"
              />
              <div class="status__desc">
                <p class="status__title">运行</p>
                <p class="status__summary">{{ runNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img
                src="../../static/dynamic-screen/debug.svg"
                alt="调试状态图标"
              />
              <div class="status__desc">
                <p class="status__title">调试</p>
                <p class="status__summary">{{ debugNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img
                src="../../static/dynamic-screen/free.svg"
                alt="空闲状态图标"
              />
              <div class="status__desc">
                <p class="status__title">空闲</p>
                <p class="status__summary">{{ freeNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img
                src="../../static/dynamic-screen/error.svg"
                alt="报警状态图标"
              />
              <div class="status__desc">
                <p class="status__title">报警</p>
                <p class="status__summary">{{ errorNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img
                src="../../static/dynamic-screen/close.svg"
                alt="关机状态图标"
              />
              <div class="status__desc">
                <p class="status__title">关机</p>
                <p class="status__summary">{{ closeNum }}</p>
              </div>
            </div>
          </div>
          <div class="center__monitor">
            <div class="monitor__title">
              <span>当前产线 </span>
              <span style="color: #00ffff">{{ curLevel }}</span>
            </div>
            <div class="monitor__box1">
              <div
                class="h-100"
                ref="charts13"
              ></div>
            </div>
          </div>
        </div>
        <div class="center__foot">
          <div class="center__foot-title">本班次时间稼动率</div>
          <div class="center__foot-box">
            <div
              class="h-100"
              ref="charts3"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <a-modal
    v-model:open="this.settingVisible"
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

<script>
import * as echarts from "echarts";
import vueSeamlessScroll from "vue-seamless-scroll/src";
import logo1Image from "@/static/logo/logo.png"
import { size } from "lodash";


export default {
  components: {
    vueSeamlessScroll,
  },
  data() {
    return {
      //定时器
      timer: null,
      timerDate: null,
      intervalTime: 60000, //10s调用一次

      // 头部信息
      logo: logo1Image, // 实际项目中应替换为真实logo路径
      title: "设备状态监控看板",
      globaltimestr: "14:30:25",
      showDate: "2025-06-17 星期二",

      // 图表显示控制
      showChart1: false,
      showChart2: false,
      showChart3: false,
      showChart4: false,

      // 状态统计
      runNum: 28,
      debugNum: 5,
      freeNum: 3,
      errorNum: 2,
      closeNum: 1,
      curLevel: "A-生产线",

      percent: 47,

      // 状态列表
      statusList: ["关机", "运行", "调试", "空闲", "报警"],

      // 滚动配置
      optionSettingLeft: {
        step: 0.5,
        limitMoveNum: 5,
        hoverStop: true,
        direction: 1,
        openWatch: true,
        singleHeight: 0,
        waitTime: 1000,
      },
      optionSettingCenter: {
        step: 0.5,
        limitMoveNum: 5,
        hoverStop: true,
        direction: 1,
        openWatch: true,
        singleHeight: 0,
        waitTime: 1000,
      },
      optionSettingRight: {
        step: 0.5,
        limitMoveNum: 5,
        hoverStop: true,
        direction: 1,
        openWatch: true,
        singleHeight: 0,
        waitTime: 1000,
      },
      optionSettingScroll: {
        direction: 2, // 0 垂直 1 向上 2 向左 3 向右
        limitMoveNum: 2, // 少于 2 条不滚动
        hoverStop: true,
        openWatch: true,
        singleWidth: 0, // 0 表示自动平均宽度
        waitTime: 1000, // 停顿时间，按需改
      },

      // 报警信息数据
      list_1: [
        {
          station_name: "加工中心-01",
          alarmContent: "温度过高",
          time_span: "00时00分00秒",
        },
        {
          station_name: "铣床-03",
          alarmContent: "刀具磨损",
          time_span: "00时00分00秒",
        },
        {
          station_name: "磨床-02",
          alarmContent: "冷却液不足",
          time_span: "00时00分00秒",
        },
        {
          station_name: "车床-05",
          alarmContent: "电压不稳",
          time_span: "00时00分00秒",
        },
        {
          station_name: "钻床-04",
          alarmContent: "主轴振动异常",
          time_span: "00时00分00秒",
        },
        {
          station_name: "加工中心-02",
          alarmContent: "气压不足",
          time_span: "00时00分00秒",
        },
      ],

      // 设备实时状态数据
      //'关机', '运行', '调试', '空闲', '报警'
      list_2: [
        { machineTitle: "加工中心-01", staus: 3, duration: "00时00分00秒" },
        { machineTitle: "铣床-02", staus: 0, duration: "00时00分10秒" },
        { machineTitle: "磨床-03", staus: 0, duration: "00时10分00秒" },
        { machineTitle: "车床-04", staus: 1, duration: "10时00分00秒" },
        { machineTitle: "钻床-05", staus: 0, duration: "00时22分00秒" },
        { machineTitle: "加工中心-06", staus: 0, duration: "00时00分02秒" },
        { machineTitle: "铣床-07", staus: 2, duration: "00时00分20秒" },
        { machineTitle: "磨床-08", staus: 0, duration: "00时20分00秒" },
        { machineTitle: "车床-09", staus: 0, duration: "00时00分02秒" },
        { machineTitle: "钻床-10", staus: 4, duration: "00时00分00秒" },
      ],

      // 当前产线列表
      monitorList: [
        [
          { machineTitle: "OP1.0", status: "error", use: "98.22" },
          { machineTitle: "OP2.0", status: "debug", use: "98.22" },
          { machineTitle: "OP3.0", status: "close", use: "98.22" },
          { machineTitle: "OP4.0", status: "run", use: "98.22" },
          { machineTitle: "OP5.0", status: "free", use: "98.22" },
        ],
        [
          { machineTitle: "OP1.0", status: "error", use: "98.22" },
          { machineTitle: "OP2.0", status: "debug", use: "98.22" },
          { machineTitle: "OP3.0", status: "close", use: "98.22" },
          { machineTitle: "OP4.0", status: "run", use: "98.22" },
          { machineTitle: "OP5.0", status: "free", use: "98.22" },
        ],
        [
          { machineTitle: "OP1.0", status: "error", use: "98.22" },
          { machineTitle: "OP2.0", status: "debug", use: "98.22" },
          { machineTitle: "OP3.0", status: "close", use: "98.22" },
          { machineTitle: "OP4.0", status: "run", use: "98.22" },
          { machineTitle: "OP5.0", status: "free", use: "98.22" },
        ],
      ],

      // 图表实例
      chart1: null,
      chart2: null,
      chart3: null,
      chart4: null,

      //设置
      settingVisible: false,
      LineCode: null,
      LineCodes: [],
    };
  },
  methods: {
    SureSelect() {
      try {
        this.tick();
      }
      catch { }
      finally { this.settingVisible = false; }
    },


    GetLineCodeInfo() {
      this.$axiosgher
        .get("iotMdc/v1/MachineLocation/GetTreeListTwo")
        .then((response) => {
          //设置产线名称
          if (response.data) {
            this.LineCodes = response.data;
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },
    selectLineCode(e) {
      this.LineCode = this.findTreeItemById(this.LineCodes, e)
    },

    findTreeItemById(tree, id) {
      for (const item of tree) {
        if (item.id == id) {
          return item; // 如果当前项的 id 匹配，返回该项
        }
        if (item.children && item.children.length > 0) {
          const result = this.findTreeItemById(item.children, id); // 递归查找子节点
          if (result) {
            return result; // 如果在子节点中找到，返回结果
          }
        }
      }
      return null; // 如果遍历完所有节点都没找到，返回 null
    },

    // 设备状态分布
    // 设备状态分布
    async Initequipment_status_distribution() {
      const weekInfo = await this.getDeviceWeekOeeInfo();
      // 生成模拟数据（保持不变）
      const totalHours = weekInfo.totalHours; // 一周总小时数作为基础
      const alarmHours = weekInfo.alarmHours; // 报警: 0-10小时
      const runningHours = weekInfo.runningHours; // 运行: 80-138小时
      const remainingHours = totalHours - runningHours - alarmHours;
      const debuggingHours = weekInfo.debugHours; // 调试: 剩余部分的0-60%
      const idleHours = weekInfo.freeHours; // 空闲: 剩余部分的0-100%
      const shutdownHours = remainingHours - debuggingHours - idleHours; // 关机: 剩余部分

      const data = {
        hour1: alarmHours, // 报警时长
        hour2: runningHours, // 运行时长
        hour3: debuggingHours, // 调试时长
        hour4: idleHours, // 空闲时长
        hour5: shutdownHours, // 关机时长
      };

      this.chart4 = echarts.init(this.$refs.charts4);
      const option = {
        legend: {
          top: 0,
          icon: "circle",
          itemHeight: 12,
          textStyle: {
            color: "#C5E5EC",
            padding: [3, 0, 0, 0],
          },
        },
        // 调整颜色顺序，确保与状态的对应关系：运行（绿）、调试（蓝）、空闲（黄）、关机（灰）、报警（红）
        color: ["#03DD82", "#5B8FF9", "#FFA33C", "#DEDEDE", "#FF1938"],
        graphic: [
          {
            type: "text",
            left: "center",
            top: "45%",
            style: {
              text: "运行总时长",
              textAlign: "center",
              fill: "#C5E5EC",
              fontSize: 12,
              color: "#C5E5EC",
            },
          },
          {
            type: "text",
            left: "center",
            top: "54%",
            style: {
              text: `${data.hour2 || 0}H`,
              textAlign: "center",
              fill: "#00FFFF",
              fontSize: 12,
              color: "#00FFFF",
              fontWeight: "bold",
            },
          },
        ],
        series: [
          {
            type: "pie",
            radius: ["40%", "80%"],
            center: ["50%", "50%"],
            label: {
              position: "inside",
              formatter: "{d}%",
            },
            data: [
              { value: data.hour2, name: "运行" }, // 绿色
              { value: data.hour3, name: "调试" }, // 蓝色
              { value: data.hour4, name: "空闲" }, // 黄色
              { value: data.hour5, name: "关机" }, // 灰色
              { value: data.hour1, name: "报警" }, // 红色
            ],
          },
        ],
      };
      this.chart4.setOption(option);
    },


    //时间稼动率统计
    async Inittop_10_time_utilization_rates() {
      const data = await this.getDeviceTimeUtilizationRateTop10();
      // 生成10个设备名称作为x轴数据
      //const xList = Array.from({ length: 10 }, (_, i) => `设备${i + 1}`);
      const xList = data.map((item) => item.machineName);

      // 生成10个60-95之间的随机百分比作为y轴数据
      //const yList = Array.from({ length: 10 }, () => Math.floor(Math.random() * 36) + 60);
      const yList = data.map((item) => item.totalValue);

      this.chart3 = echarts.init(this.$refs.charts3);
      const option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
          formatter(params) {
            return params[0].marker + "时间稼动率：" + params[0].value + "%";
          }, // 绑定this上下文
        },
        grid: {
          top: 40,
          left: 36,
          right: 64,
          bottom: 16,
          containLabel: true,
        },
        xAxis: [
          {
            name: "工位",
            nameTextStyle: {
              color: "#C5E5EC",
            },
            type: "category",
            data: xList,
            axisTick: { show: false },
            axisLine: {
              lineStyle: {
                color: "#516685",
              },
            },
            axisLabel: {
              textStyle: {
                color: "#C5E5EC",
              },
              interval: 0,

            },
          },
        ],
        yAxis: [
          {
            name: "稼动率",
            nameTextStyle: {
              color: "#C5E5EC",
            },
            type: "value",
            min: 0,
            max: 100,
            interval: 25,
            axisLine: {
              show: false,
            },
            axisTick: { show: false },
            axisLabel: {
              textStyle: {
                color: "#C5E5EC",
              },
              formatter: "{value}%",
            },
            splitLine: {
              lineStyle: {
                color: "#516685",
              },
            },
          },
        ],
        series: [
          {
            type: "bar",
            barMaxWidth: 32,
            data: yList,
            itemStyle: {
              normal: {
                color: function (params) {
                  const index = params.dataIndex;
                  const hue = (index * 137.5) % 360;
                  const saturation = 65;
                  const lightness = 55;

                  // 正确归一化一次即可
                  const h = hue / 360;
                  const s = saturation / 100;
                  const l = lightness / 100;

                  const c = (1 - Math.abs(2 * l - 1)) * s;
                  const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
                  const m = l - c / 2;

                  let r = 0, g = 0, b = 0;
                  if (h < 1 / 6) { r = c; g = x; b = 0; }
                  else if (h < 2 / 6) { r = x; g = c; b = 0; }
                  else if (h < 3 / 6) { r = 0; g = c; b = x; }
                  else if (h < 4 / 6) { r = 0; g = x; b = c; }
                  else if (h < 5 / 6) { r = x; g = 0; b = c; }
                  else { r = c; g = 0; b = x; }

                  r = Math.round((r + m) * 255);
                  g = Math.round((g + m) * 255);
                  b = Math.round((b + m) * 255);

                  return `rgb(${r},${g},${b})`;
                },
              },
            },
            label: {
              show: true,            // 关键：打开标签
              position: 'top',       // 顶部
              distance: 4,           // 离柱子距离
              color: '#C5E5EC',         // 文字颜色
              fontSize: 12,
              formatter: '{c}%'      // 显示数值并带百分号
            }
          },
        ],
      };
      this.chart3.setOption(option);
    },

    //时间稼动率统计
    async Inittop_device_utilization_rates() {
      const data = await this.getDeviceTimeUtilizationRateState();
      // 生成10个设备名称作为x轴数据
      //const xList = Array.from({ length: 10 }, (_, i) => `设备${i + 1}`);
      const xList = data.map((item) => item.name);

      const max = Math.max(...data.map(o => o.totalHours));   // 最大小时数
      const maxValue = Math.ceil(max);
      const valueInterval = Math.ceil(maxValue / 5);
      //console.log(...xList.map(o => o.TotalHours), maxValue, valueInterval, 6666);
      // 生成10个60-95之间的随机百分比作为y轴数据
      //const yList = Array.from({ length: 10 }, () => Math.floor(Math.random() * 36) + 60);
      const yList = data.map((item) => item.totalHours);

      this.chart13 = echarts.init(this.$refs.charts13);
      const option = {
        title: {
          text: '机床辅助状态统计',
          left: 'center',
          textStyle: {
            fontSize: 20,
            color: 'rgb(231,163,104)',
          },

        },
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
          formatter(params) {
            return params[0].marker + "时间稼动率：" + params[0].value + "%";
          }, // 绑定this上下文
        },
        grid: {
          top: 40,
          left: 36,
          right: 64,
          bottom: 16,
          containLabel: true,
        },
        xAxis: [
          {
            name: "状态",
            nameTextStyle: {
              color: "#C5E5EC",
            },
            type: "category",
            data: xList,
            axisTick: { show: false },
            axisLine: {
              lineStyle: {
                color: "#516685",
              },
            },
            axisLabel: {
              textStyle: {
                color: "#C5E5EC",
              },
              interval: 0,

            },
          },
        ],
        yAxis: [
          {
            name: "单位:小时",
            nameTextStyle: {
              color: "#C5E5EC",
            },
            type: "value",
            min: 0,
            max: maxValue,
            interval: valueInterval,
            axisLine: {
              show: false,
            },
            axisTick: { show: false },
            axisLabel: {
              textStyle: {
                color: "#C5E5EC",
              },
              formatter: "{value}",
            },
            splitLine: {
              lineStyle: {
                color: "#516685",
              },
            },
          },
        ],
        series: [
          {
            type: "bar",
            barMaxWidth: 32,
            data: yList,
            itemStyle: {
              normal: {
                color: function (params) {
                  const index = params.dataIndex;
                  return data[index].color;
                },
              },
            },
            label: {
              show: true,            // 关键：打开标签
              position: 'top',       // 顶部
              distance: 4,           // 离柱子距离
              color: '#C5E5EC',         // 文字颜色
              fontSize: 12,
              formatter: '{c}'      // 显示数值并带百分号
            }
          },
        ],
      };
      this.chart13.setOption(option);
    },


    //时间稼动率
    initUtilizationRateChart() {
      // 直接在方法内部生成演示数据（60-95之间的随机百分比）


      this.chart2 = echarts.init(this.$refs.charts2);
      const option = {
        series: [
          {
            type: "gauge",
            detail: {
              formatter: "{value}%",
              textStyle: {
                fontSize: 16,
                color: "#13DDF8",
              },
            },
            data: [{ value: this.percent, name: "时间稼动率" }],
            radius: "85%",
            axisLine: {
              lineStyle: {
                width: 10,
                color: [
                  [0.2, "#03DD82"],
                  [0.8, "#5B8FF9"],
                  [1, "#FFA33C"],
                ],
              },
            },
            splitLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
              color: "#C5E5EC",
              fontSize: 10,
              distance: -12,
            },
            title: {
              offsetCenter: [0, "75%"],
              textStyle: {
                color: "#C5E5EC",
                fontSize: 14,
              },
            },
          },
        ],
      };
      this.chart2.setOption(option);
    },
    back() {
      if (!document.fullscreenElement) {
        // 如果不在全屏，就执行普通返回逻辑
        this.$router.go(-1);
        return;
      }

      // 如果在全屏，先尝试退出
      const exit =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.mozCancelFullScreen ||
        document.msExitFullscreen;

      exit
        ?.call(document)
        .then(() => {
          // 退出成功后再返回
          this.$router.go(-1);
        })
        .catch(() => {
          // 退出失败也返回
          this.$router.go(-1);
        });
    },
    setting() {
      this.settingVisible = true;
    },
    // 今日报警TOP5
    async initAlarmTop5Chart() {
      const alInfos = await this.getDeviceAlTop5Info();

      // 生成演示数据
      const generateDemoAlarmData = () => {
        const filteredAlInfos = alInfos.filter((x) => x.totalMinutes > 1);
        const sortAlInfos = filteredAlInfos
          .sort((a, b) => b.totalMinutes - a.totalMinutes)
          .slice(0, 5);
        const alarmTypes = sortAlInfos.map((x) => x.machineName);
        return {
          xList: alarmTypes,
          yList: sortAlInfos.map((x) => Math.floor(x.totalMinutes)),
        };
      };

      const { xList, yList } = generateDemoAlarmData();
      this.chart1 = echarts.init(this.$refs.chartRef);

      const option = {
        title: false,
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
          formatter(params) {
            return params[0].marker + "报警时长：" + params[0].value + "分钟";
          },
        },
        grid: {
          top: 12,
          left: 24,
          right: 48,
          bottom: 24,
          containLabel: true,
        },
        xAxis: {
          type: "value",
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: "#C5E5EC",
            fontSize: 10,
          },
          splitLine: {
            lineStyle: {
              color: "#516685",
            },
          },
        },
        yAxis: {
          type: "category",
          data: xList,
          axisLine: {
            lineStyle: {
              color: "#516685",
            },
          },
          axisLabel: {
            color: "#C5E5EC",
            interval: 0,
            rotate: 0,
          },
          axisTick: { show: false },
        },
        series: [
          {
            name: "报警时长",
            type: "bar",
            data: yList,
            barMaxWidth: 18,
            itemStyle: {
              normal: {
                color: "#FFA33C",
              },
            },
          },
        ],
      };
      this.chart1.setOption(option);
    },
    getClass(v, i) {
      if (v === "split") {
        return "split-line";
      } else if (v === "footer") {
        return "footer-line";
      } else {
        return v.status === 0 ? "active" : v.status === 3 ? "error" : "normal";
      }
    },

    //查询设备状态
    getDevcieStatus() {
      const request = this.getLineCondition();
      this.$axiosgher
        .post("iotMdc/v1/MachineStatistics/GetMachineStatusCount", [request])
        .then((response) => {
          this.runNum = response.data.runningCount;
          this.debugNum = response.data.debugCount;
          this.freeNum = response.data.idleCount;
          this.errorNum = response.data.alarmCount;
          this.closeNum = response.data.offlineCount;
        })
        .catch((error) => { })
        .finally(() => { });
    },
    //得到当前产线和运行时间
    getDeviceLineStatus() {
      const request = this.getLineCondition();
      this.$axiosgher
        .post("iotMdc/v1/MachineStatistics/GetMachineListWithActStatusV2", [request])
        .then((response) => {
          //设置产线名称
          this.curLevel = request ? response.data[0].machineLocationNode : response.data[0].machineLocationNode.split('>')[0];
          //设置设备实时状态
          let list2 = [];
          let list3 = [[], [], []]; //当前产线数据
          const groupCount = response.data[0].machineList.length / 3;
          let count = 1;
          response.data[0].machineList.forEach((device) => {
            list2.push({
              machineTitle: this.getDeviceShowName(device.machineSn),
              staus: this.getDeviceRunningStatus(device.statusTypeCode),
              duration: device.duration,
            });
            //处理中间设备展示
            let index = 0;
            if (groupCount === 0 || count <= groupCount) index = 0;
            else if (count > groupCount && count <= groupCount * 2) index = 1;
            else if (count > 2 * groupCount) index = 2;
            list3[index].push({
              machineTitle: this.getDeviceShowName(device.machineSn),
              status: this.getDeviceRunningStatusV2(device.statusTypeCode),
              use: device.totalValue
            });
            count++;
          });
          this.list_2 = list2;
          this.monitorList = list3;
        })
        .catch((error) => { this.monitorList = [[], [], []]; this.list_2 = []; })
        .finally(() => { });
    },
    getDeviceRunningStatus(code) {
      //'关机', '运行', '调试', '空闲', '报警'
      switch (code) {
        case "Running":
          return 1;
        case "Offline":
          return 0;
        case "Alarm":
          return 4;
        case "Idle":
          return 2;
        case "Debug":
          return 3;
      }
    },
    getDeviceRunningStatusV2(code) {
      //'关机', '运行', '调试', '空闲', '报警'
      switch (code) {
        case "Running":
          return "run";
        case "Offline":
          return "close";
        case "Alarm":
          return "error";
        case "Idle":
          return "free";
        case "Debug":
          return "debug";
      }
    },
    getDeviceShowName(name, max = 10) {
      if (name.length >= max) {
        return name.slice(0, max) + "...";
      }
      return name;
    },
    //得到设备报警状态
    async getDeviceAlStatus() {
      const request = this.getLineCondition();
      try {
        const response = await this.$axiosgher.post(
          "iotMdc/v1/MachineStatistics/GetAllActAlarmInfo", [request]
        );
        //设置当前报警信息
        //  { station_name: '加工中心-01', alarmContent: '温度过高', time_span: "00时00分00秒" },
        let list1 = [];
        response.data.forEach((device) => {
          list1.push({
            station_name: this.getDeviceShowName(device.machineSn),
            alarmContent: this.getDeviceShowName(
              device.alarmInformation.alarmMessage
            ),
            time_span: device.duration,
          });
        });
        this.list_1 = list1;
        return response.data;
      } catch (error) {
        this.list_1 = [];
        return [];
      }
    },

    async getDeviceAlTop5Info() {
      var request = this.getLineCondition();
      try {
        const response = await this.$axiosgher.post(
          "iotMdc/v1/MachineStatistics/GetTodayAlarmTop5Info", [request]
        );
        return response.data;
      } catch (error) {
        return [];
      }
    },
    getLineCondition() {
      if (this.LineCode) {
        return {
          desc: true,
          name: "MachineLocationId",
          orderBy: true,
          type: "value",
          value: this.LineCode.id
        };
      }
    },
    //得到设备时间稼动率TOP10
    async getDeviceTimeUtilizationRateTop10() {
      try {
        const request = this.getLineCondition();
        const response = await this.$axiosgher.post(
          "iotMdc/v1/MachineStatistics/GetAllDeviceTodayOee", [request]
        );
        const dataList = response.data || []; // 兜底空数组

        const sliced = dataList;
        const index = dataList.length - 1;
        this.percent = 0;
        let totalRunningInfo = 0;
        let totalOnlineInfo = 0;
        for (let i = index; i >= 0; i--) {
          totalRunningInfo += dataList[i].totalRunningInfo;
          totalOnlineInfo += dataList[i].totalOnlineInfo;
        }
        this.percent = ((totalRunningInfo / totalOnlineInfo) * 100).toFixed(2);
        this.initUtilizationRateChart();
        return sliced; // 这里才真正返回数组
      } catch (error) {
        return []; // 出错也返回空数组
      }
    },
    async getDeviceTimeUtilizationRateState() {
      try {
        const request = this.getLineCondition();
        const response = await this.$axiosgher.post(
          "iotMdc/v1/MachineStatistics/GetAllDeviceThirtyDayState", [request]
        );
        const dataList = response.data || []; // 兜底空数组
        return dataList; // 这里才真正返回数组
      } catch (error) {
        return []; // 出错也返回空数组
      }
    },
    //得到设备一周状态信息
    async getDeviceWeekOeeInfo() {
      try {
        const request = this.getLineCondition();
        const response = await this.$axiosgher.post(
          "iotMdc/v1/MachineStatistics/GetWeekOeeStatusInfo", [request]
        );
        return response.data;
      } catch (error) {
        return [];
      }
    },
    //循环调用接口更新页面
    async tick() {
      this.getDevcieStatus();
      this.getDeviceLineStatus();
      this.getDeviceAlStatus();
      this.initAlarmTop5Chart();
      this.Inittop_10_time_utilization_rates();
      this.Inittop_device_utilization_rates();
      this.Initequipment_status_distribution();
    },
  },

  mounted() {

    const canvas = document.getElementById('logoCanvas');
    const ctx = canvas.getContext('2d');

    // 加载图片
    const img = new Image();
    img.src = logo1Image;
    img.onload = () => {
      // 绘制图片到canvas
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // 获取图像数据
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // 遍历每个像素
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // 如果是黑色，将其变为白色
        if (r < 50 && g < 50 && b < 50) {
          data[i] = 255; // 红色通道
          data[i + 1] = 255; // 绿色通道
          data[i + 2] = 255; // 蓝色通道
        }
      }

      // 将修改后的图像数据绘制回canvas
      ctx.putImageData(imageData, 0, 0);
    };

    this.GetLineCodeInfo();

    this.tick();

    //定时遍历
    this.timer = setInterval(() => {
      this.tick();
    }, this.intervalTime);
    this.timerDate = setInterval(() => {
      const now = new Date();
      this.globaltimestr = now.toLocaleTimeString("zh-CN", { hour12: false });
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
      this.showDate = `${y}-${m}-${d} ${weekday}`;
    }, 1000);
  },
  beforeUnmount() {
    clearInterval(this.timer);
    clearInterval(this.timerDate);
  },
};
</script>

<style lang="less" scoped>
@import "../../style/machineStatus.less";
</style>
