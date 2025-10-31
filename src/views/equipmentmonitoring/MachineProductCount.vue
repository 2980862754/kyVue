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
              v-model:value="mainFormData.DeviceNo"
              style="width: 10vw;"
              allowClear
              mode="multiple"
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
          <a-form-item class="
              form_item">
            <a-button
              type="primary"
              @click="onMainSubmit"
            >查询</a-button>
          </a-form-item>
        </a-form>

      </a-page-header>
      <a-table
        :loading="mainLoading"
        :columns="mainColumns"
        :rowKey="record => record.id"
        :data-source="mainDataSource"
        :scroll="{x:400,y:500}"
        :expand-column-width="100"
        :pagination="pagination"
        class="components-table-demo-nested"
        @change="mainTableChange"
      >
      </a-table>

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
  toRaw,
  h,
  toHandlerKey,
  onMounted,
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
import { titleProps } from "ant-design-vue/es/typography/Title";
import { number } from "echarts";
import { booleanType } from "ant-design-vue/es/_util/type";
import { calendarEmits } from "element-plus";
import zhCN from "ant-design-vue/es/locale/zh_CN";
import dayjs from "dayjs";
import { Dayjs } from "dayjs";
import "dayjs/locale/zh-cn"; // 引入中文语言包
dayjs.locale("zh-cn"); // 设置语言为中--用于picker

const mainLoading = ref(true);
const mainPageInfo: PageInfo = reactive({
  PageIndex: 1,
  PageSize: 10,
  Total: 0,
});

const mainColumns: TableColumnType[] = [
  {
    title: "序号",
    dataIndex: "index",
    key: "index",
    align: "center",
    width: "auto",
    customRender: ({ index }) => `${index + 1}`, // 使用解构语法获取 index
  },
  {
    title: "设备号",
    dataIndex: "machineSn",
    key: "machineSn",
    align: "center",
    width: "auto",
  },
  {
    title: "设备名称",
    dataIndex: "machineName",
    key: "machineName",
    align: "center",
    width: "auto",
  },
  {
    title: "产量",
    dataIndex: "count",
    key: "count",
    align: "center",
    width: "auto",
     sorter: (a: ProductCountInfo, b:ProductCountInfo ) => a.count - b.count,
  },
];

interface MainFormInfo {
  Time: Array<string>;
  DeviceNo: Array<string>;
  LineCode: Array<string>;
}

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

interface ProductCountInfo extends MiddleBaseInfo {
  count: number;
  machineName: string;
  machineSn: string;
  mid: number;
}

const deviceNo = ref<DeviceNo[]>([]);
const LineCodes = ref<LineInfo[]>([]);

const mainFormData: UnwrapRef<MainFormInfo> = reactive({
  DeviceNo: [],
  Time: [],
  LineCode: [],
});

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

const mainDataSource = ref<ProductCountInfo[]>([]);

const mainFormRef = ref();
const onMainSubmit = () => {
  mainFormRef.value
    .validate()
    .then(() => {
      getProductCountInfo();
    })
    .catch((error) => {
      console.log("error", error);
    })
    .finally(() => {});
};

const mainTableChange = async (e) => {
  mainPageInfo.PageIndex = e.current;
  mainPageInfo.PageSize = e.pageSize;
  try {
    getProductCountInfo();
  } catch (e) {
  } finally {
  }
};

class MachineRequestInfo {
  Mids: Array<string>;
  TimeRange: Array<string>;
  Page: number;
  PageSize: number;
}

function GetConditionInfo() {
  const request = new MachineRequestInfo();
  request.Mids = mainFormData.DeviceNo;
  request.Page = mainPageInfo.PageIndex;
  request.PageSize = mainPageInfo.PageSize;
  request.TimeRange = mainFormData.Time;
  return request;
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
      "iotMdc/v1/machine/GetMachineScadaList?scadaType=Cnc&&channel=1",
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

function getProductCountInfo() {
  mainLoading.value = true;
  mainDataSource.value = [];
  const request = GetConditionInfo();
  axiosgher
    .post("iotMdc/v1/MachineStatistics/GetMachineProductCount", request)
    .then((response) => {
      //设置产线名称
      if (response.data) {
        mainDataSource.value = response.data.currentPageData;
        mainPageInfo.Total = response.data.totalCount;
      }
    })
    .catch((error) => {})
    .finally(() => {
      mainLoading.value = false;
    });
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

//初始化
onMounted(async () => {
  try {
    const { start, end } = GetCurrentDayStartAndEnd();
    mainFormData.Time = [start, end];
    GetLineCodeInfo();
    getProductCountInfo();
  } catch (e) {
  } finally {
  }
});
// 分页器配置
const pagination = computed(() => ({
  current: mainPageInfo.PageIndex,
  pageSize: mainPageInfo.PageSize,
  total: mainPageInfo.Total,
  showTotal: (total: number) => `共 ${total} 条`,
  showQuickJumper: true, //  显示 “Go to”
  showSizeChanger: true, // 可选：每页条数选择器
  pageSizeOptions: ["10", "20", "50", "100"],
}));
</script>



<style lang="less" scoped>
.page {
  background-color: rgb(241, 237, 237);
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
}
.editable-row-operations a {
  margin-right: 8px;
}
.text-del {
  color: red;
}
.form_item {
  margin-bottom: 10px;
}
:deep(.ant-table-thead > tr > th) {
  line-height: 0.2; // 调整行高
}
</style>

