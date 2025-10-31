<template>
  <!-- 设备状态看板 -->
  <div class="dashboard-container">
    <div class="dashboard-header">
      <img class="header__logo" :src="logo" alt="系统logo" />
      <span class="header__title">{{ title }}</span>
      <div class="header__group">
        <div class="header__group-icons">
          <!-- <img src="../../static/dynamic-screen/settingcarousel.svg" @click="settingCarousel()"
                        v-if="title" /> -->
          <img @click="back" src="../../static/dynamic-screen/quit.svg" alt="退出按钮" />
        </div>
        <div class="header__group-time">
          <p class="header__group-time-top">{{ globaltimestr }}</p>
          <p class="header__group-time-foot">{{ showDate }}</p>
        </div>
      </div>
    </div>
    <div class="dashboard-main">
      <div class="main__left">
        <div class="left__item mb-24">
          <div class="left__item-title">实时数据</div>
          <div class="left__item-box">

            <ul class="list__title real-time-data">
              <li class="list__item">工位</li>
              <li class="list__item">程序号</li>
              <li class="list__item">进给值</li>
              <li class="list__item">主轴转速</li>
              <li class="list__item">产量</li>
              <li class="list__item">产品</li>
            </ul>
            <vue-seamless-scroll :data="list_3" :class-option="optionSettingLeft" class="item__box">
              <ul class="list__items real-time-data">
                <li class="list__item" v-for="(v, i) in list_3" :key="'list_3' + i">
                  <div>{{ v.station }}</div>
                  <div>{{ v.programNo }}</div>
                  <div>{{ v.feedRate }}</div>
                  <div>{{ v.spindleSpeed }}</div>
                  <div>{{ v.currentc }}</div>
                  <div>{{ this.pdevice }}</div>
                </li>
              </ul>
            </vue-seamless-scroll>
          </div>
        </div>
        <div class="left__item mb-24">
          <div class="left__item-title">今日设备报警时长TOP5</div>
          <div class="left__item-box">
            <div class="h-100" ref="chartRef"></div>
          </div>
        </div>
        <div class="left__item">
          <div class="left__item-title">
            实时报警信息
            <span v-if="lastUpdateTime" class="update-time">({{ lastUpdateTime }})</span>
          </div>
          <div class="left__item-box">
            <ul class="list__title">
              <li class="list__item">工位</li>
              <li class="list__item">报警内容</li>
              <li class="list__item">持续时长</li>
            </ul>
            <div v-if="loading" class="loading-indicator">
              <div class="loading-spinner"></div>
              <span>加载中...</span>
            </div>
            <vue-seamless-scroll v-else-if="list_1.length > 1" :data="list_1" :class-option="optionSettingLeft" class="item__box">
              <ul class="list__items">
                <li class="list__item" v-for="(v, i) in list_1" :key="'list_1' + i">
                  <div>{{ v.station_name }}</div>
                  <div>{{ v.alarmContent }}</div>
                  <div>{{ v.time_span }}</div>
                </li>
              </ul>
            </vue-seamless-scroll>
            <div v-else class="item__box">
              <ul class="list__items">
                <li class="list__item" v-for="(v, i) in list_1" :key="'list_1' + i">
                  <div>{{ v.station_name }}</div>
                  <div>{{ v.alarmContent }}</div>
                  <div>{{ v.time_span }}</div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div class="main__center">
        <div class="center__top mb-24">
          <div class="center__summary">
            <div class="center__status">
              <img src="../../static/dynamic-screen/run.svg" alt="运行状态图标" />
              <div class="status__desc">
                <p class="status__title">运行</p>
                <p class="status__summary">{{ runNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img src="../../static/dynamic-screen/debug.svg" alt="调试状态图标" />
              <div class="status__desc">
                <p class="status__title">调试</p>
                <p class="status__summary">{{ debugNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img src="../../static/dynamic-screen/free.svg" alt="空闲状态图标" />
              <div class="status__desc">
                <p class="status__title">空闲</p>
                <p class="status__summary">{{ freeNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img src="../../static/dynamic-screen/error.svg" alt="报警状态图标" />
              <div class="status__desc">
                <p class="status__title">报警</p>
                <p class="status__summary">{{ errorNum }}</p>
              </div>
            </div>
            <div class="center__status">
              <img src="../../static/dynamic-screen/close.svg" alt="关机状态图标" />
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
            <div class="monitor__box">
              <div class="status-back-img"></div>
            </div>
          </div>
        </div>
        <div class="center__foot">
          <div class="center__foot-title">时间稼动率TOP10</div>
          <div class="center__foot-box">
            <div class="h-100" ref="charts3"></div>
          </div>
        </div>
      </div>
      <div class="main__right">
        <div class="right__item mb-24">
          <div class="right__item-title">设备实时状态</div>
          <div class="right__item-box">
            <ul class="list__title">
              <li class="list__item">工位</li>
              <li class="list__item">设备状态</li>
              <li class="list__item">持续时长</li>
            </ul>
            <vue-seamless-scroll :data="list_2" :class-option="optionSettingRight" class="item__box">
              <ul class="list__items">
                <li class="list__item" v-for="(v, i) in list_2" :key="'list_2' + i">
                  <div>{{ v.machineTitle }}</div>
                  <div :class="`status-text${v.staus}`">
                    {{ statusList[v.staus] }}
                  </div>
                  <div>{{ v.duration }}</div>
                </li>
              </ul>
            </vue-seamless-scroll>
          </div>
        </div>
        <div class="right__item">
          <div class="right__item-title">设备状态分布</div>
          <div class="right__item-box">
            <div class="h-100" ref="charts4"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from "echarts";
import vueSeamlessScroll from "vue-seamless-scroll/src";

export default {
  components: {
    vueSeamlessScroll,
  },
  data() {
    return {
      //定时器
      timer: null,
      timerDate: null,
      intervalTime: 30000, //10s调用一次

      // 头部信息
      logo: "", // 实际项目中应替换为真实logo路径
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
      curLevel: "紧固件-生产线",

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
        // 添加默认数据，避免页面显示空白
        {
          station_name: "暂无报警",
          alarmContent: "设备运行正常",
          time_span: "00时00分00秒"
        },
        // 添加测试数据用于验证对齐
        {
          station_name: "001-01",
          alarmContent: "温度过高报警",
          time_span: "02时15分30秒"
        },
        {
          station_name: "002-03",
          alarmContent: "压力异常",
          time_span: "01时45分12秒"
        }
      ],

      // 设备实时状态数据
      //'关机', '运行', '调试', '空闲', '报警'
      list_2: [

      ],

      // 当前产线列表
      monitorList: [

      ],

      // 图表实例
      chart1: null,
      chart2: null,
      chart3: null,
      chart4: null,
      pdevice: "0",
      // 新增数据用于调试
      list_3: [

      ],
      loading: false, // 新增加载状态
      lastUpdateTime: "", // 新增最后更新时间
    };
  },
  methods: {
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
          top: 24,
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
            top: "50%",
            style: {
              text: `${data.hour2 || 0}H`,
              textAlign: "center",
              fill: "#00FFFF",
              fontSize: 24,
              color: "#00FFFF",
              fontWeight: "bold",
            },
          },
        ],
        series: [
          {
            type: "pie",
            radius: ["40%", "65%"],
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
      const xList = data.map((item) => item.machineSn);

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
                color: "#5B8FF9",
              },
            },
          },
        ],
      };
      this.chart3.setOption(option);
    },

    //时间稼动率
    initUtilizationRateChart() {
      // 由于已经改为列表显示，此方法不再需要
      return;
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

 
    // 今日报警TOP5弃用
    async initAlarmTop5Chart() {
      const alInfos = await this.getDeviceAlTop5Info();

      // 生成演示数据
      const generateDemoAlarmData = () => {
        const filteredAlInfos = alInfos.filter((x) => x.totalMinutes > 1);
        const sortAlInfos = filteredAlInfos
          .sort((a, b) => b.totalMinutes - a.totalMinutes)
          .slice(0, 5);
        const alarmTypes = sortAlInfos.map((x) => x.machineSn);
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
      this.$axiosgher
        .get("iotMdc/v1/Machine/GetMachineStatusCount")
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
      this.$axiosgher
        .get("iotMdc/v1/Machine/GetMachineListWithActStatus?size=5")
        .then((response) => {
          //设置产线名称
          this.curLevel = "紧固件-生产线";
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
            });
            count++;
          });
          this.list_2 = list2;
          this.monitorList = list3;
        })
        .catch((error) => { })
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
      this.loading = true; // 开始加载
      try {
        const response = await this.$axiosgher.get(
          "iotMdc/v1/Machine/GetAllActAlarmInfo"
        );
        
        // 检查响应数据是否有效
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          //设置当前报警信息
          let list1 = [];
          response.data.forEach((device) => {
            if (device && device.machineSn && device.alarmInformation) {
              list1.push({
                station_name: this.getDeviceShowName(device.machineSn),
                alarmContent: this.getDeviceShowName(
                  device.alarmInformation.alarmMessage
                ),
                time_span: device.duration || "00时00分00秒",
              });
            }
          });
          
          // 如果有有效数据，更新列表
          if (list1.length > 0) {
            this.list_1 = list1;
            this.lastUpdateTime = new Date().toLocaleTimeString("zh-CN", { hour12: false }); // 更新最后更新时间
          } else {
            // 如果没有有效数据，显示无报警状态
            this.list_1 = [{
              station_name: "暂无报警",
              alarmContent: "设备运行正常",
              time_span: "00时00分00秒"
            }];
            this.lastUpdateTime = ""; // 清空最后更新时间
          }
        } else {
          // 响应数据无效，显示无报警状态
          this.list_1 = [{
            station_name: "暂无报警",
            alarmContent: "设备运行正常",
            time_span: "00时00分00秒"
          }];
          this.lastUpdateTime = ""; // 清空最后更新时间
        }
        
        return response.data || [];
      } catch (error) {
        console.error("获取设备报警状态失败:", error);
        // 出错时显示无报警状态
        this.list_1 = [{
          station_name: "暂无报警",
          alarmContent: "设备运行正常",
          time_span: "00时00分00秒"
        }];
        this.lastUpdateTime = ""; // 清空最后更新时间
        return [];
      } finally {
        this.loading = false; // 结束加载
      }
    },
    //得到设备时间稼动率TOP10
    async getDeviceTimeUtilizationRateTop10() {
      try {
        const response = await this.$axiosgher.get(
          "iotMdc/v1/Machine/GetAllDeviceTodayOee"
        );
        const dataList = response.data || []; // 兜底空数组
        const sliced = dataList.slice(0, 10);
        const index = dataList.length - 1;
        this.percent = 0;
        for (let i = index; i >= 0; i--) {
          if (Number(dataList[i].totalValue) > 0) {
            this.percent = dataList[i].totalValue;
            break;
          }
        }
        // this.initUtilizationRateChart(); // 不再需要调用图表初始化
        return sliced; // 这里才真正返回数组
      } catch (error) {
        return []; // 出错也返回空数组
      }
    },
    //得到设备一周状态信息
    async getDeviceWeekOeeInfo() {
      try {
        const response = await this.$axiosgher.get(
          "iotMdc/v1/Machine/GetWeekOeeStatusInfo"
        );
        return response.data;
      } catch (error) {
        return [];
      }
    },

        // 获取今日报警TOP5信息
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

    // 获取产线条件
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

    // 获取设备数据并处理数控机床最小稼动率列表
    async getDeviceData() {
      try {
        const response = await this.$axiosgher.get("iotMdc/v1/Machine/GetMachineListData");
        const deviceData = response.data;

        console.log("getDeviceData 接口返回数据:", deviceData); // 添加调试信息

        // 处理数据，转换为列表格式
        let listdata = [];
        Object.keys(deviceData).forEach(key => {
          const device = deviceData[key];

          // 放宽过滤条件，只要设备对象存在就处理

          let products = "0";

          if (key == 2001) {
            const pnNum = (device.pn || "").toString().replace(/\D+/g, ""); // 只保留数字
            products = (pnNum && pnNum !== "0") ? `紧固件${pnNum}` : "0";
            this.pdevice = products;
          }


          console.log("处数据:", this.pdevice); // 添加调试信息

          if (device && typeof device === 'object') {
            listdata.push({
              station: String(key).slice(2), // 工位为key (20001)
              programNo: device.pn || "0", // 程序号产品号：pn
              feedRate: device.fro || "0", // 进给值：froS
              spindleSpeed: device.ss1 || "0", // 主轴转速：ss1
              currentc: device.currentc || "0", // 参量
              product: products
            });
          }
        });

        console.log("处理后的列表数据:", listdata); // 添加调试信息
        this.list_3 = listdata;


      } catch (error) {
        console.error("获取设备数据失败:", error);
        // 出错时也使用默认数据

      }
    },

    //循环调用接口更新页面
    async tick() {
      this.getDevcieStatus();
      this.getDeviceLineStatus();
      const alInfos = await this.getDeviceAlStatus();
      this.initAlarmTop5Chart();
      this.Inittop_10_time_utilization_rates();
      this.Initequipment_status_distribution();
      await this.getDeviceData(); // 调用 getDeviceData 方法
    },

    // 新增方法用于调试
    testData() {
      this.list_3 = [

      ];
    },
  },
  mounted() {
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
@import "../../style/machineStatusV1.less";
</style>
