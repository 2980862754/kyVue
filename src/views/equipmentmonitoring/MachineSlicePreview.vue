<template>
  <!--保证控件是中文-->
  <a-config-provider :locale="zhCN">
    <div class="page">
      <a-page-header class="page-head">
        <a-form
          ref="mainFormRef"
          :model="mainFormData"
          layout="inline"
        >

          <a-form-item
            class="form_item"
            label="产线层级："
          >
            <a-cascader
              v-model:value="mainFormData.LineCode"
              allowClear
              style="width: 10vw;"
              :options="LineCodes"
              placeholder="选择产线"
              @change="selectLineCode"
            />
          </a-form-item>

          <a-form-item
            class="form_item"
            label="设备编号："
          >
            <a-select
              show-search
              mode="multiple"
              v-model:value="mainFormData.DeviceNo"
              style="width: 10vw;"
              allowClear
              option-filter-prop="label"
              placeholder="请选择设备编号"
            >
              <a-select-option
                v-for="item in deviceNo"
                :key="item.id"
                :label="item.name"
                :value="item.value"
              >{{item.name}}</a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item
            class="form_item"
            label="通道号："
          >

            <a-input-number
              v-model:value="mainFormData.Channel"
              :min="1"
              :max="10"
            />

          </a-form-item>

          <a-form-item
            class="form_item"
            name="StartDate"
            label="时间："
          >
            <a-range-picker
              :placeholder="['开始时间', '结束时间']"
              v-model:value="mainFormData['Time']"
              show-time
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              :locale="zhCN"
              :disabled-date="disabledDate"
              @change="onTimeChange"
            />
          </a-form-item>
          <a-form-item class="form_item">
            <a-button
              type="primary"
              @click="onMainSubmit"
            >查询</a-button>
          </a-form-item>
        </a-form>
      </a-page-header>

      <div
        class="page-body"
        ref="scrollRoot"
      >

        <a-spin
          size="large"
          v-if="!isSpinLoading"
        />
        <div v-else>
          <a-layout
            class="m-layout"
            v-for="item in machineSliceInfos"
            :key="item.id"
          >
            <a-layout-header class="m-layout-head">{{item.machineSn}}({{item.machineName}})[{{item.channel}}]</a-layout-header>
            <a-layout-content class="m-layout-content">
              <div style="  height: 150px; width: 100%;">
                <GtChart
                  :widths="'100%'"
                  :key="item.id"
                  :chartId="item.id"
                  :timeSliceData="item.timeSliceInfo?.timeSliceData"
                  :startTime="item.timeSliceInfo?.startDate"
                  :endTime="item.timeSliceInfo?.endDate"
                ></GtChart>
              </div>
            </a-layout-content>
          </a-layout>
          <div
            v-if="isShowLoad"
            style="display: flex;justify-content: center; width: 100%;"
          >
            <span
              :spinning="isDownLaod"
              style="margin-right: 5px;"
            >{{bottomRemark}}</span>
            <a-spin v-if="isLastLaodSpainShow" />
          </div>

        </div>
        <!--哨兵-->
        <div
          v-if="isShowLoad"
          ref="sentinel"
          style="height: 1px;"
        ></div>
      </div>
    </div>

  </a-config-provider>

</template>
<script lang="ts" setup>
import { DownOutlined, SearchOutlined } from "@ant-design/icons-vue";
import type {
  TableProps,
  FormInstance,
  SelectProps,
  TableColumnType,
} from "ant-design-vue";
import {
  computed,
  UnwrapRef,
  reactive,
  ref,
  Ref,
  toRaw,
  h,
  toHandlerKey,
  onMounted,
  onUnmounted,
  nextTick,
  CSSProperties,
} from "vue";
import { cloneDeep, indexOf, iteratee, keyBy, update } from "lodash-es";
import {
  Add,
  Update,
  Delete,
  GetTableColumnInfo,
  SelectByPage,
  Select,
  SelectAll,
  MiddlePageCheckInfo,
  MiddleCheckInfo,
  GetCurrentDayStartAndEnd,
  MiddleReturnInfo,
  PageInfo,
  type MiddleBaseInfo,
  MiddleType,
} from "@/utils/middleCommon";
import axiosgher from "../../axios/axiosgher";
import GtChart from "../../components/GtChartV2.vue";
import { titleProps } from "ant-design-vue/es/typography/Title";
import { number } from "echarts";
import * as echarts from "echarts";
import { booleanType } from "ant-design-vue/es/_util/type";
import { calendarEmits } from "element-plus";
import zhCN from "ant-design-vue/es/locale/zh_CN";
import dayjs from "dayjs";
import { Dayjs } from "dayjs";
import "dayjs/locale/zh-cn"; // 引入中文语言包
dayjs.locale("zh-cn"); // 设置语言为中--用于picker

class PageInfoV2 extends PageInfo {
  public PageCount: number = 1;
}

const mainPageInfo: PageInfoV2 = reactive({
  PageIndex: 1,
  PageSize: 10,
  Total: 0,
  PageCount: 1,
});

class TimeSliceInfo {
  startDate: string;
  endDate: string;
  runningTotalSeconds: number;
  alarmTotalSeconds: number;
  idleTotalSeconds: number;
  offlineTotalSeconds: number;
  debugTotalSeconds: number;
  timeSliceData: TimeSliceData[];
}

class TimeSliceData {
  startDate: string;
  endDate: string;
  workStatus: number;
  stateName: string;
  stateCode: string;
  id: number;
  totalSecond: number;
}

interface MainFormInfo {
  Time: Array<string>;
  DeviceNo: Array<string>;
  LineCode: Array<string>;
  Channel: number;
}

const mainFormData: UnwrapRef<MainFormInfo> = reactive({
  DeviceNo: [],
  Time: [],
  LineCode: [],
  Channel: null,
});

const LAST_PAGE = "已经是最后一页";
const DOWN_LOAD = "加载中...";
const bottomRemark = ref<string>(DOWN_LOAD);
const isDownLaod = ref(true);
const sentinel = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;
const scrollRoot = ref<HTMLElement | null>(null);

//#region 保证时间范围一个月
type RangeValue = [Dayjs, Dayjs];
const hackValue = ref<RangeValue>(null);
const disabledDate = (current: Dayjs) => {
  const start = hackValue.value ? dayjs(hackValue.value[0]) : null; // 确保 start 是 Dayjs 对象
  if (!start) return false; // 如果没有开始日期，不进行限制

  const endOfMonth = start.add(1, "month"); // 计算一个月后的日期
  return current.isBefore(start) || current.isAfter(endOfMonth);
};
const onTimeChange = (value: RangeValue) => {
  hackValue.value = value;
};
//#endregion

// const handleScroll = async (event) => {
//   const { scrollTop, clientHeight, scrollHeight } = event.target;
//   console.log(55555555, scrollTop, clientHeight, scrollHeight);
//   if (scrollTop + clientHeight + 1 >= scrollHeight) {
//     await get_detailed_data_down();
//   }
// };

const mainFormRef = ref();
const onMainSubmit = () => {
  mainFormRef.value
    .validate()
    .then(async () => {
      mainPageInfo.PageIndex = 1;
      mainPageInfo.PageSize = 10;
      mainPageInfo.PageCount = 1;
      mainPageInfo.Total = 0;
      await get_detailed_data_init();
    })
    .catch((error) => {
      console.log("error", error);
    })
    .finally(() => {});
};

class MachineSliceInfo {
  id: number;
  machineSn: string = "043-2";
  machineName: string = "加工中心";
  channel: number = 1;
  //shiftCode: string = "Day";
  timeSliceInfo: TimeSliceInfo;

  constructor(init: Partial<MachineSliceInfo> = {}) {
    this.id = init.id!;
    this.machineSn = init.machineSn ?? this.machineSn;
    this.machineName = init.machineName ?? this.machineName;
    this.channel = init.channel ?? this.channel;
    //this.shiftCode = init.shiftCode ?? this.shiftCode;
    this.timeSliceInfo = init.timeSliceInfo ?? this.timeSliceInfo;
  }
}

const machineSliceInfos = ref<MachineSliceInfo[]>([
  //   new MachineSliceInfo({ id: 1 }),
  //   new MachineSliceInfo({ id: 2 }),
  //   new MachineSliceInfo({ id: 3 }),
  //   new MachineSliceInfo({ id: 4 }),
]);

function GetSliceMachineCondition() {
  let request = {
    pageSize: mainPageInfo.PageSize,
    pageIndex: mainPageInfo.PageIndex,
    conditions: [],
    idList: mainFormData.DeviceNo,
  };

  if (
    mainFormData.Time?.length == 2 &&
    mainFormData.Time[0] &&
    mainFormData.Time[1]
  ) {
    request["startDate"] = mainFormData.Time[0];
    request["endDate"] = mainFormData.Time[1];
  }

  if (mainFormData.Channel) {
    request["conditions"].push({
      Name: "Channel",
      Value: mainFormData.Channel,
      Type: MiddleType.Value,
      OrderBy: true,
      Desc: true,
    });
  }

  if (
    mainFormData.LineCode?.length > 0 &&
    mainFormData.LineCode[mainFormData.LineCode.length - 1]
  ) {
    request["conditions"].push({
      Name: "MachineLocationId",
      Value: mainFormData.LineCode[mainFormData.LineCode.length - 1],
      Type: MiddleType.Value,
      OrderBy: true,
      Desc: true,
    });
  }

  return request;
}

async function get_detailed_data_init() {
  if (observer && sentinel.value) observer.unobserve(sentinel.value);
  isSpinLoading.value = false;
  bottomRemark.value = DOWN_LOAD;
  document.documentElement.style.setProperty("--pageBodyAlign", "center");
  machineSliceInfos.value = [];
  await axiosgher
    .post(
      "iotMdc/v1/Machine/GetMachineGroupTimeSliceMapPageList",
      GetSliceMachineCondition()
    )
    .then((response) => {
      if (response.data && response.data?.currentPageData?.length > 0) {
        mainPageInfo.Total = response.data.totalCount;
        mainPageInfo.PageCount = response.data.pageCount;
        response.data.currentPageData.forEach((item) => {
          machineSliceInfos.value.push(
            new MachineSliceInfo({
              id: item.id,
              machineName: item.machineName,
              machineSn: item.machineSn,
              timeSliceInfo: item,
              channel: item.channel,
            })
          );
        });

        if (mainPageInfo.PageIndex < mainPageInfo.PageCount)
          mainPageInfo.PageIndex++;
        else if ((mainPageInfo.PageIndex = mainPageInfo.PageCount)) {
          {
            bottomRemark.value = LAST_PAGE;
            isLastLaodSpainShow.value = false;
          }
        }
      }
    })
    .catch((error) => {})
    .finally(() => {
      document.documentElement.style.setProperty("--pageBodyAlign", "default");
      isSpinLoading.value = true;
      nextTick(() => {
        if (observer && sentinel.value) observer.observe(sentinel.value);
      });
      //checkIfScrollable();
    });
}

// function checkIfScrollable() {
//   nextTick(() => {
//     nextTick(() => {
//       const el = document.querySelector(".page-body") as HTMLElement;
//       if (el) {
//         isShowLoad.value = el.scrollHeight > el.clientHeight;
//         //console.log("是否出现滚动条：", hasScroll);
//       }
//     });
//   });
// }

const isShowLoad = computed(
  () => mainPageInfo.PageIndex <= mainPageInfo.PageCount
);

async function get_detailed_data_down() {
  isDownLaod.value = true;
  await axiosgher
    .post(
      "iotMdc/v1/Machine/GetMachineGroupTimeSliceMapPageList",
      GetSliceMachineCondition()
    )
    .then((response) => {
      if (response.data && response.data?.currentPageData?.length > 0) {
        mainPageInfo.Total = response.data.totalCount;
        mainPageInfo.PageCount = response.data.pageCount;
        response.data.currentPageData.forEach((item) => {
          machineSliceInfos.value.push(
            new MachineSliceInfo({
              id: item.id,
              machineName: item.machineName,
              machineSn: item.machineSn,
              timeSliceInfo: item,
              channel: item.channel,
            })
          );
        });

        if (mainPageInfo.PageIndex < mainPageInfo.PageCount)
          mainPageInfo.PageIndex++;
        else if ((mainPageInfo.PageIndex = mainPageInfo.PageCount)) {
          bottomRemark.value = LAST_PAGE;
          isLastLaodSpainShow.value = false;
        }
      }
    })
    .catch((error) => {})
    .finally(() => {
      isDownLaod.value = false;
      //checkIfScrollable();
    });
}

const isLastLaodSpainShow = ref(true);
const deviceNo = ref<DeviceNo[]>([]);
const LineCodes = ref<LineInfo[]>([]);

interface DeviceNo {
  id: number;
  name: string;
  value: string;
}

interface LineInfo extends MiddleBaseInfo {
  children: LineInfo[];
  value: string;
  label: string;
  locationCode: string;
  locationName: string;
  pid: number;
  dncProgramFileId: number | null;
}

const selectLineCode = () => {
  const request: MiddleCheckInfo[] = [
    {
      Name: "MachineLocationId",
      Value: mainFormData.LineCode[mainFormData.LineCode.length - 1],
      OrderBy: true,
      Desc: true,
      Type: MiddleType.Value,
    },
  ];

  axiosgher
    .post(
      "iotMdc/v1/machine/GetMachineScadaList?scadaType=none&&channel=1",
      request
    )
    .then((response) => {
      //设置产线名称
      if (response.data) {
        response.data?.forEach((item) => {
          deviceNo.value.push({
            id: item.id,
            name: item.machineSn,
            value: item.daqMid,
          });
        });
      }
    })
    .catch((error) => {})
    .finally(() => {});
};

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

const margin = Math.max(window.innerHeight * 0.2, 450);
const isSpinLoading = ref(true);
const isInitialized = ref(false); // 是否完成初始化
//const isShowLoad = ref(true);

//初始化
onMounted(async () => {
  try {
    GetLineCodeInfo();
    const { start, end } = GetCurrentDayStartAndEnd();
    mainFormData.Time = [start, end];
    await get_detailed_data_init();

    //#region 哨兵-监控滚动是否滚动到最下面
    isInitialized.value = true; // 初始化完成

    observer = new IntersectionObserver(
      async ([entry]) => {
        if (
          entry.isIntersecting &&
          bottomRemark.value != LAST_PAGE &&
          isInitialized.value
        ) {
          await get_detailed_data_down();
        }
      },
      {
        root: scrollRoot.value, // 关键：指定滚动容器
        rootMargin: `0px 0px ${margin}px 0px`,
      }
    );

    if (sentinel.value) {
      observer.observe(sentinel.value);
    }
    //#endregion
  } catch (e) {
  } finally {
  }
});

onUnmounted(() => {
  if (observer && sentinel.value) {
    observer.unobserve(sentinel.value);
  }
});
</script>



<style lang="less" scoped>
.page {
  background-color: rgb(241, 237, 237);
  display: flex;
  flex-direction: column;
  height: 94vh;
  overflow: hidden;
  .page-head {
    border: 1px solid white;
    background-color: white;
    border-radius: 8px;
    margin-bottom: 0.6%;
    min-height: 10%;

    .page-head-button {
      margin-right: 1%;
    }
  }
  .page-body {
    flex: 1;
    border: 1px solid white;
    background-color: white;
    border-radius: 8px;
    overflow-y: auto;
    text-align: center;
    align-content: var(--pageBodyAlign, center);
    padding-bottom: 40px;
  }
}

.m-layout {
  margin-bottom: 3%;

  .m-layout-head {
    text-align: left;
    font-weight: 1000;
    font-size: calc(100vh / 50.5);
    color: black;
    line-height: 64px;
    background-color: white;
  }
  .m-layout-content {
    text-align: center;
    min-height: 120;
    line-height: 120px;
    color: #fff;
    background-color: white;
  }
}
</style>

