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
              allow-clear
              placeholder="请选择设备编号"
              option-filter-prop="label"
            >
              <a-select-option
                v-for="item in deviceNo"
                :key="item.id"
                :label="item.name"
                :value="item.value"
              >
                {{ item.name }}
              </a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item
            class="form_item"
            label="刀位号："
          >
            <a-input
              allowClear
              v-model:value="mainFormData.ToolNo"
            />
          </a-form-item>

          <a-form-item
            class="form_item"
            label="刀具名称："
          >
            <a-input
              allowClear
              v-model:value="mainFormData.ToolName"
            />
          </a-form-item>

          <a-form-item
            class="form_item"
            label="通道号："
          >

            <a-input-number
              v-model:value="mainFormData.SysNo"
              :min="1"
              :max="10"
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
        <template #bodyCell="{ column ,record}">
          <template v-if="column.key === 'toolLifeState'">
            <a-progress
              v-if="record.toolRateLife > 0"
              :percent="((record.toolRealLife / record.toolRateLife) * 100).toFixed(2)"
              :size="[300, 20]"
              :strokeColor="((record.toolRealLife / record.toolRateLife) * 100) >= 90 ? 'red' : 'default'"
            />
            <div v-else>未启用</div>
          </template>
        </template>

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
    title: "通道号",
    dataIndex: "channel",
    key: "channel",
    align: "center",
    width: "auto",
  },
  {
    title: "刀位号",
    dataIndex: "toolNo",
    key: "toolNo",
    align: "center",
    width: "auto",
  },
  {
    title: "刀具名称",
    dataIndex: "toolName",
    key: "toolName",
    align: "center",
    width: "auto",
  },
  {
    title: "额定寿命",
    dataIndex: "toolRateLife",
    key: "toolRateLife",
    align: "center",
    width: "auto",
  },
  {
    title: "使用寿命",
    dataIndex: "toolRealLife",
    key: "toolRealLife",
    align: "center",
    width: "auto",
  },
  {
    title: "寿命状态",
    dataIndex: "toolLifeState",
    key: "toolLifeState",
    align: "center",
    width: "auto",
  },
  {
    title: "上次换刀时间",
    dataIndex: "lastChangeTime",
    key: "lastChangeTime",
    align: "center",
    width: "auto",
  },
];

interface ToolInfo extends MiddleBaseInfo {
  lastChangeTime: string;
  channel: number;
  machineSn: string;
  toolNo: string;
  toolName: string;
  toolRateLife: string;
  toolRealLife: string;
  toolSister: number;
  toolLifeAlarm: string;
  toolLen: string;
  toolRadius: string;
  toolOffset1: string;
  toolOffset2: string;
}

interface MainFormInfo {
  ToolNo: string;
  ToolName: string;
  DeviceNo: string;
  SysNo: number;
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

const deviceNo = ref<DeviceNo[]>([]);
const LineCodes = ref<LineInfo[]>([]);

const mainFormData: UnwrapRef<MainFormInfo> = reactive({
  ToolNo: "",
  DeviceNo: "",
  ToolName: "",
  SysNo: null,
  LineCode: [],
});

const mainDataSource = ref<ToolInfo[]>([]);

const showParamDatas = (record) => {};

const mainFormRef = ref();
const onMainSubmit = () => {
  mainFormRef.value
    .validate()
    .then(() => {
      GetToolManagement();
    })
    .catch((error) => {
      console.log("error", error);
    })
    .finally(() => {});
};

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
    .post("iotMdc/v1/machine/GetMachineScadaList?scadaType=Life", request)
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

const mainTableChange = async (e) => {
  mainPageInfo.PageIndex = e.current;
  mainPageInfo.PageSize = e.pageSize;
  try {
    GetToolManagement();
  } catch (e) {
  } finally {
  }
};

function GetConditionInfo() {
  const condition: MiddleCheckInfo[] = [];
  if (mainFormData.DeviceNo && mainFormData.DeviceNo != "") {
    const checkInfoItem = new MiddleCheckInfo<MiddleType>();
    checkInfoItem.Name = "Mid";
    checkInfoItem.Desc = true;
    checkInfoItem.OrderBy = true;
    checkInfoItem.Type = MiddleType.Value;
    checkInfoItem.Value = mainFormData.DeviceNo;
    condition.push(checkInfoItem);
  }

  if (mainFormData.ToolNo && mainFormData.ToolNo != "") {
    const checkInfoItem = new MiddleCheckInfo<MiddleType>();
    checkInfoItem.Name = "ToolNo";
    checkInfoItem.Desc = true;
    checkInfoItem.OrderBy = true;
    checkInfoItem.Type = MiddleType.Value;
    checkInfoItem.Value = mainFormData.ToolNo;
    condition.push(checkInfoItem);
  }

  if (mainFormData.ToolName && mainFormData.ToolName != "") {
    const checkInfoItem = new MiddleCheckInfo<MiddleType>();
    checkInfoItem.Name = "ToolName";
    checkInfoItem.Desc = true;
    checkInfoItem.OrderBy = true;
    checkInfoItem.Type = MiddleType.FuzzyValue;
    checkInfoItem.Value = mainFormData.ToolName;
    condition.push(checkInfoItem);
  }

  if (mainFormData.SysNo) {
    const checkInfoItem = new MiddleCheckInfo<MiddleType>();
    checkInfoItem.Name = "Channel";
    checkInfoItem.Desc = true;
    checkInfoItem.OrderBy = true;
    checkInfoItem.Type = MiddleType.Value;
    checkInfoItem.Value = mainFormData.SysNo?.toString();
    condition.push(checkInfoItem);
  }

  return condition;
}

function GetToolManagement() {
  const request = new MiddlePageCheckInfo();
  request.PageIndex = mainPageInfo.PageIndex;
  request.PageSize = mainPageInfo.PageSize;
  mainPageInfo.Total = 0;
  request.Conditions = GetConditionInfo();
  mainLoading.value = true;

  mainDataSource.value = [];
  axiosgher
    .post("iotMdc/v1/machine/GetMachineScadaToolManafemnetInfo", request)
    .then((response) => {
      //设置产线名称
      if (response.data) {
        const result: MiddleReturnInfo<ToolInfo> = response.data;
        mainDataSource.value = result.currentPageData;
        mainPageInfo.Total = result.totalCount;
      }
    })
    .catch((error) => {})
    .finally(() => {
      mainLoading.value = false;
    });
}

//初始化
onMounted(async () => {
  try {
    GetLineCodeInfo();
    GetToolManagement();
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

