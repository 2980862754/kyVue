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
            name="StartDate"
            label="站点时间："
          >
            <a-range-picker
              allowClear
              :placeholder="['开始时间', '结束时间']"
              v-model:value="mainFormData['StartDate']"
              show-time
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              :locale="zhCN"
            />
          </a-form-item>

          <a-form-item
            class="form_item"
            label="物料编号："
            name="MaterialSn"
          >
            <a-input
              allowClear
              v-model:value="mainFormData.MaterialSn"
            />
          </a-form-item>

          <a-form-item
            class="form_item"
            label="产品编号："
            name="productSn"
          >
            <a-input
              allowClear
              v-model:value="mainFormData.ProductSn"
            />
          </a-form-item>

          <a-form-item
            class="form_item"
            label="产线编号："
            name="LineCode"
          >
            <a-select
              v-model:value="mainFormData.LineCode"
              style="width: 10vw;"
              allowClear
              show-search
              placeholder="请选择产线编号"
              @change="productionLineChnage"
            >
              <a-select-option
                v-for="item in productionLineInfos"
                :key="item.id"
                :value="item.lineCode"
              >{{item.lineCode}}</a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item
            class="form_item"
            label="设备编号："
            name="MachineSn"
          >
            <a-select
              style="width: 10vw;"
              allowClear
              show-search
              v-model:value="mainFormData.MachineSn"
              placeholder="请选择设备编号"
            >
              <a-select-option
                v-for="item in machineInfos"
                :key="item.id"
                :value="item.machineSn"
              >{{item.machineSn}}</a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item
            class="form_item"
            label="站点状态："
            name="StationStateName"
          >
            <a-select
              style="width: 10vw;"
              allowClear
              show-search
              v-model:value="mainFormData.StationStateName"
              placeholder="请选择站点状态"
            >
              <a-select-option
                v-for="item in stationStateInfos"
                :key="item.id"
                :value="item.stationStateName"
              >{{item.stationStateName}}</a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item
            class="form_item"
            label="产品状态："
            name="ProductionStateName"
          >
            <a-select
              style="width: 10vw;"
              allowClear
              show-search
              v-model:value="mainFormData.ProductionStateName"
              placeholder="请选择产品状态"
            >
              <a-select-option
                v-for="item in productStateInfos"
                :key="item.id"
                :value="item.productionStateName"
              >{{item.productionStateName}}</a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item
            class="form_item"
            name="ProductStartDate"
            label="生产时间："
          >
            <a-range-picker
              allowClear
              :placeholder="['开始时间', '结束时间']"
              v-model:value="mainFormData['ProductStartDate']"
              show-time
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              :locale="zhCN"
            />
          </a-form-item>

          <a-form-item class="form_item">
            <a-button
              type="primary"
              @click="onMainSubmit"
            >查询</a-button>
            <a-button
              style="margin-left: 10px"
              type="primary"
              @click="onMainExport"
            >导出</a-button>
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
          <template v-if="column.key === 'operation'">
            <a-typography-link @click="showParamDatas(record)">参数</a-typography-link>
          </template>
        </template>

      </a-table>

      <a-modal
        v-model:open="openParamModal"
        width="100%"
        title="设备参数"
        :okButtonProps="{ style: { display: 'none' } }"
        cancelText="取消"
      >

        <div class="page">
          <a-page-header class="page-head">

            <a-form
              ref="productParamsFormRef"
              :model="productParamsFormData"
              layout="inline"
            >

              <a-form-item
                class="form_item"
                label="参数名称："
                name="ParamCode"
              >
                <a-select
                  v-model:value="productParamsFormData.ParamCodes"
                  style="width: 10vw;"
                  allowClear
                  show-search
                  mode="multiple"
                  optionFilterProp="label"
                  placeholder="请选择参数名称"
                >
                  <a-select-option
                    v-for="(item,index) in proudctParamsInfos"
                    :key="index"
                    :value="item.paramCode"
                    :label="item.paramName"
                  >{{item.paramName}}</a-select-option>
                </a-select>
              </a-form-item>

              <a-form-item class="form_item">
                <a-button
                  type="primary"
                  @click="onProductParamsSubmit"
                >查询</a-button>
                <!-- <a-button
              style="margin-left: 10px"
              type="primary"
              @click="onMainExport"
            >导出</a-button> -->
              </a-form-item>
            </a-form>

          </a-page-header>
          <a-table
            :loading="productDataLoading"
            :columns="productParamsColumns"
            :rowKey="record => record.id"
            :data-source="productParamsDataSource"
            :scroll="{x:400,y:500}"
            :expand-column-width="100"
            :pagination="paginationParam"
            class="components-table-demo-nested"
            @change="productParamTableChange"
          >
            <template #bodyCell="{ column ,record}">
              <template v-if="column.key === 'operation'">
                <a-typography-link @click="showParamDatas(record)">参数</a-typography-link>
              </template>
            </template>

          </a-table>
        </div>

      </a-modal>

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
import { cloneDeep, iteratee, keyBy, update } from "lodash-es";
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
const productDataLoading = ref(true);
const openParamModal = ref(false);
const mainPageInfo: PageInfo = reactive({
  PageIndex: 1,
  PageSize: 10,
  Total: 0,
});
const productDataPageInfo: PageInfo = reactive({
  PageIndex: 1,
  PageSize: 10,
  Total: 0,
});

interface ProductRecordInfo extends MiddleBaseInfo {
  productSn: string;
  productStartDate: Date;
  productEndDate: Date;
  exceptionDesc: string;
  materialSn: string;
  lineCode: string;
  lineName: string;
  processCode: string;
  processName: string;
  stationCode: string;
  stationName: string;
  machineSn: string;
  stationStateCode: string;
  stationStateName: string;
  productionStateCode: string;
  productionStateName: string;
  productRecordId: number;
  workProcessId: number;
  startDate: Date;
  endDate: Date;
  productionStateDictId: number;
  workStationId: number;
  isException: number;
  guid: string;
}

interface MainFormInfo {
  ProductStartDate: Array<string>;
  MaterialSn: string;
  LineCode: string;
  MachineSn: string;
  StationStateName: string;
  ProductionStateName: string;
  StartDate: Array<string>;
  ProductSn: string;
}

interface ProductFormInfo {
  // MachineSn:string;
  // MachineName:string;
  // MachineModel:string;
  ParamCodes: Array<string>;
  //RecordDateTime: Array<string>;
}

const mainFormRef = ref();
const productParamsFormRef = ref();
const onMainSubmit = () => {
  mainFormRef.value
    .validate()
    .then(() => {
      checkInfo.value = [];
      if (
        mainFormData.ProductStartDate?.length == 2 &&
        mainFormData.ProductStartDate[0] &&
        mainFormData.ProductStartDate[1] &&
        mainFormData.ProductStartDate[0] !== "" &&
        mainFormData.ProductStartDate[1] !== ""
      ) {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "ProductStartDate";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.DateRange;
        checkInfoItem.Value = [
          mainFormData.ProductStartDate[0],
          mainFormData.ProductStartDate[1],
        ];
        checkInfo.value.push(checkInfoItem);
      }

      if (mainFormData.MaterialSn && mainFormData.MaterialSn !== "") {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "MaterialSn";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.FuzzyValue;
        checkInfoItem.Value = mainFormData.MaterialSn;
        checkInfo.value.push(checkInfoItem);
      }

      if (mainFormData.ProductSn && mainFormData.ProductSn !== "") {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "ProductSn";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.FuzzyValue;
        checkInfoItem.Value = mainFormData.ProductSn;
        checkInfo.value.push(checkInfoItem);
      }

      if (mainFormData.LineCode && mainFormData.LineCode !== "") {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "LineCode";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.Value;
        checkInfoItem.Value = mainFormData.LineCode;
        checkInfo.value.push(checkInfoItem);
      }

      if (mainFormData.MachineSn && mainFormData.MachineSn !== "") {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "MachineSn";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.Value;
        checkInfoItem.Value = mainFormData.MachineSn;
        checkInfo.value.push(checkInfoItem);
      }

      if (
        mainFormData.StationStateName &&
        mainFormData.StationStateName !== ""
      ) {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "StationStateName";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.Value;
        checkInfoItem.Value = mainFormData.StationStateName;
        checkInfo.value.push(checkInfoItem);
      }

      if (
        mainFormData.ProductionStateName &&
        mainFormData.ProductionStateName !== ""
      ) {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "ProductionStateName";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.Value;
        checkInfoItem.Value = mainFormData.ProductionStateName;
        checkInfo.value.push(checkInfoItem);
      }

      if (
        mainFormData.StartDate?.length == 2 &&
        mainFormData.StartDate[0] &&
        mainFormData.StartDate[1] &&
        mainFormData.StartDate[0] !== "" &&
        mainFormData.StartDate[1] !== ""
      ) {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "StartDate";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.DateRange;
        checkInfoItem.Value = [
          mainFormData.StartDate[0],
          mainFormData.StartDate[1],
        ];
        checkInfo.value.push(checkInfoItem);
      }

      GetProductRecordPageList();
    })
    .catch((error) => {
      console.log("error", error);
    });
};

const onProductParamsSubmit = () => {
  productParamsFormRef.value
    .validate()
    .then(() => {
      productParamsCheckInfo.value = [];

      if (productParamsFormData.ParamCodes?.length > 0) {
        const checkInfoItem = new MiddleCheckInfo<MiddleType>();
        checkInfoItem.Name = "ParamCodes";
        checkInfoItem.Desc = true;
        checkInfoItem.OrderBy = true;
        checkInfoItem.Type = MiddleType.Value;
        checkInfoItem.Value = productParamsFormData.ParamCodes;
        productParamsCheckInfo.value.push(checkInfoItem);
      }

      GetProductParamInfos();
    })
    .catch((error) => {
      console.log("error", error);
    });
};

const onMainExport = () => {
  mainFormRef.value
    .validate()
    .then(() => {
      console.log("values", mainFormData, toRaw(mainFormData));
    })
    .catch((error) => {
      console.log("error", error);
    });
};
const resetMainForm = () => {
  mainFormRef.value.resetFields();
};
const mainFormData: UnwrapRef<MainFormInfo> = reactive({
  ProductStartDate: ["", ""],
  MachineSn: "",
  LineCode: "",
  MaterialSn: "",
  ProductSn: "",
  StationStateName: "",
  ProductionStateName: "",
  StartDate: ["", ""],
});

const productParamsFormData: UnwrapRef<ProductFormInfo> = reactive({
  ParamCodes: [],
});

const checkInfo = ref<MiddleCheckInfo[]>([]);

const mainDataSource = ref<ProductRecordInfo[]>([]);

const mainColumns: TableColumnType[] = [
  {
    title: "序号",
    dataIndex: "index",
    key: "index",
    fixed: "left",
    align: "center",
    width: 60,
    customRender: ({ index }) => `${index + 1}`, // 使用解构语法获取 index
  },
  {
    title: "产品编号",
    dataIndex: "productSn",
    key: "productSn",
    fixed: "left",
    align: "center",
    width: 200,
  },
  {
    title: "工序编号",
    dataIndex: "processCode",
    key: "processCode",
    align: "center",
    width: 100,
  },
  {
    title: "站点编号",
    dataIndex: "stationCode",
    key: "stationCode",
    align: "center",
    width: 200,
  },
  {
    title: "设备编号",
    dataIndex: "machineSn",
    key: "machineSn",
    align: "center",
    width: 200,
  },
  {
    title: "工序名称",
    dataIndex: "processName",
    key: "processName",
    align: "center",
    width: 200,
  },
  {
    title: "站点状态",
    dataIndex: "stationStateName",
    key: "stationStateName",
    align: "center",
    width: 200,
  },
  // {
  //   title: "产品状态编号",
  //   dataIndex: "productionStateCode",
  //   key: "productionStateCode",
  //   align: "center",
  //   width: 200,
  // },
  {
    title: "产品状态",
    dataIndex: "productionStateName",
    key: "productionStateName",
    align: "center",
    width: 200,
  },
  {
    title: "站点开始时间",
    dataIndex: "startDate",
    key: "startDate",
    align: "center",
    width: 200,
  },
  {
    title: "站点结束时间",
    dataIndex: "endDate",
    key: "endDate",
    align: "center",
    width: 200,
  },
  {
    title: "产线编号",
    dataIndex: "lineCode",
    key: "lineCode",
    align: "center",
    width: 100,
  },
  {
    title: "产线名称",
    dataIndex: "lineName",
    key: "lineName",
    align: "center",
    width: 100,
  },

  {
    title: "站点名称",
    dataIndex: "stationName",
    key: "stationName",
    align: "center",
    width: 200,
  },

  // {
  //   title: "站点状态编号",
  //   dataIndex: "stationStateCode",
  //   key: "stationStateCode",
  //   align: "center",
  //   width: 200,
  // },

  {
    title: "生产开始时间",
    dataIndex: "productStartDate",
    key: "productStartDate",
    align: "center",
    width: 200,
  },
  {
    title: "生产结束时间",
    dataIndex: "productEndDate",
    key: "productEndDate",
    align: "center",
    width: 200,
  },
  {
    title: "物料编号",
    dataIndex: "materialSn",
    key: "materialSn",
    align: "center",
    width: 200,
  },
  {
    title: "生产异常描述",
    dataIndex: "exceptionDesc",
    key: "exceptionDesc",
    align: "center",
    width: 200,
  },
  {
    title: "操作",
    key: "operation",
    fixed: "right",
    align: "center",
    width: 100,
  },
];

const productParamsColumns: TableColumnType[] = [
  {
    title: "序号",
    dataIndex: "index",
    key: "index",
    align: "center",
    fixed: "left",
    width: 60,
    customRender: ({ index }) => `${index + 1}`, // 使用解构语法获取 index
  },
  {
    title: "设备编号",
    dataIndex: "machineSn",
    key: "machineSn",
    align: "center",
    width: 200,
  },
  {
    title: "设备名称",
    dataIndex: "machineName",
    key: "machineName",
    align: "center",
    width: 200,
  },
  {
    title: "设备型号",
    dataIndex: "machineModel",
    key: "machineModel",
    align: "center",
    width: 200,
  },
  {
    title: "读取时间",
    dataIndex: "recordDateTime",
    key: "recordDateTime",
    align: "center",
    width: 200,
  },
  {
    title: "参数名称",
    dataIndex: "paramName",
    key: "paramName",
    align: "center",
    width: 200,
  },
  {
    title: "参数值",
    dataIndex: "value",
    key: "value",
    align: "center",
    width: "auto",
  },
];

const productParamsDataSource = ref<ProudctParamsInfo[]>([]);

const mainTableChange = async (e) => {
  mainPageInfo.PageIndex = e.current;
  mainPageInfo.PageSize = e.pageSize;
  try {
    mainLoading.value = true;
    GetProductRecordPageList();
  } catch (e) {
  } finally {
    mainLoading.value = false;
  }
};

function GetProductRecordPageList() {
  mainLoading.value = true;
  const request = new MiddlePageCheckInfo();
  request.PageIndex = mainPageInfo.PageIndex;
  request.PageSize = mainPageInfo.PageSize;
  request.Conditions = checkInfo.value;

  axiosgher
    .post("iotJhFms/v1/ProductManage/GetProductRecordPageList", request)
    .then((response) => {
      //设置产线名称
      if (response.data) {
        mainDataSource.value = [];
        const result: MiddleReturnInfo<ProductRecordInfo> = response.data;
        mainPageInfo.Total = result.totalCount;
        mainDataSource.value = result.currentPageData;
      }
    })
    .catch((error) => {})
    .finally(() => {
      mainLoading.value = false;
    });
}

//#region 产线编号下拉信息
interface ProductionLineInfo extends MiddleBaseInfo {
  lineCode: string;
  lineName: string;
}

const productionLineInfos = ref<ProductionLineInfo[]>([]);

function getProductionLineList() {
  axiosgher
    .post("iotJhFms/v1/ProductionLine/GetList", [])
    .then((response) => {
      //设置产线名称
      if (response.data) {
        productionLineInfos.value = [];
        const result: ProductionLineInfo[] = response.data;
        if (result?.length > 0) {
          productionLineInfos.value = result;
        }
      }
    })
    .catch((error) => {})
    .finally(() => {});
}

const productionLineChnage = (value) => {
  if (value) {
    const condition = new MiddleCheckInfo();
    condition.Name = "MachineLocationCode";
    condition.Desc = false;
    condition.OrderBy = false;
    condition.Type = MiddleType.Value;
    condition.Value = value;

    getMchineList(condition);
  }
};
//#endregion

//#region 设备编号下拉信息
interface MachineInfo extends MiddleBaseInfo {
  machineClassCode: string | null;
  machineClassName: string | null;
  machineControllerCode: string | null;
  machineControllerName: string | null;
  machineLocationCode: string;
  machineLocationName: string;
  machineTypeCode: string;
  machineTypeName: string;
  machineManufacturerSn: string | null;
  machineManufacturerName: string | null;
  machineDistributorSn: string | null;
  machineDistributorName: string | null;
  userCode: string | null;
  userName: string | null;
  imageName: string | null;
  imgUrl: string | null;
  machineControllerId: number;
  machine_location_pid: string | null;
  machine_machine_pid: string | null;
  id: number;
  machineSn: string;
  machineName: string;
  userId: number;
  machineControlSystemId: number;
  machineTypeId: number;
  imgId: number;
  machineConfigId: number;
  machineClassId: number;
  machineModel: string;
  machineManufacturerId: number;
  machineDistributorId: number;
  manufacturingSn: string;
  manufacturingDate: Date;
  assetEntryDate: Date;
  machineLocationId: number;
  remarks: string | null;
  daqMid: number;
  machineStatusId: number;
  mdc: number;
}

const machineInfos = ref<MachineInfo[]>([]);

function getMchineList(condition: MiddleCheckInfo) {
  const request = [condition];
  axiosgher
    .post("iotMdc/v1/Machine/GetList", request)
    .then((response) => {
      //设置产线名称
      if (response.data) {
        machineInfos.value = [];
        const result: MachineInfo[] = response.data;
        if (result?.length > 0) {
          machineInfos.value = result;
        }
      }
    })
    .catch((error) => {})
    .finally(() => {});
}
//#endregion

//#region 站点状态下拉信息
interface StationStateInfo {
  id: number;
  stationStateCode: string;
  stationStateName: string;
}

const stationStateInfos = ref<StationStateInfo[]>([]);

function getSationStateList() {
  axiosgher
    .get("iotJhFms/v1/SysDictionaryValue/GetStationStateList")
    .then((response) => {
      //设置产线名称
      if (response.data) {
        stationStateInfos.value = [];
        const result: StationStateInfo[] = response.data;
        if (result?.length > 0) {
          stationStateInfos.value = result;
        }
      }
    })
    .catch((error) => {})
    .finally(() => {});
}
//#endregion

//#region 生产状态下拉信息

interface ProductionStateInfo {
  id: number;
  productionStateCode: string;
  productionStateName: string;
}

const productStateInfos = ref<ProductionStateInfo[]>([]);

function getProductStateList() {
  axiosgher
    .get("iotJhFms/v1/SysDictionaryValue/GetProductionStateList")
    .then((response) => {
      //设置产线名称
      if (response.data) {
        productStateInfos.value = [];
        const result: ProductionStateInfo[] = response.data;
        if (result?.length > 0) {
          productStateInfos.value = result;
        }
      }
    })
    .catch((error) => {})
    .finally(() => {});
}
//#endregion

//#region 参数
class WrokStationRecordParams extends MiddlePageCheckInfo {
  guid: string;
}

interface ParamNameInfo {
  paramName: string;
  paramCode: string;
  scadaCode: string;
}

interface ProudctParamsInfo extends MiddleBaseInfo {
  machineSn: string;
  machineName: string;
  machineModel: string;
  paramName: string;
  paramCode: string;
  value: string;
  recordDateTime: string;
}

const proudctParamsInfos = ref<ParamNameInfo[]>([]);

const productParamsCheckInfo = ref<MiddleCheckInfo[]>([]);

const localSelectGuid = ref<string>("");

const showParamDatas = (column: ProductRecordInfo) => {
  openParamModal.value = true;
  localSelectGuid.value = column.guid;
  productDataPageInfo.PageIndex = 1;
  productDataPageInfo.PageSize = 10;
  productDataPageInfo.Total = 0;
  productParamsCheckInfo.value = [];
  productParamsFormData.ParamCodes = [];
  GetProductParamInfos();
};

const productParamTableChange = async (e) => {
  productDataPageInfo.PageIndex = e.current;
  productDataPageInfo.PageSize = e.pageSize;
  try {
    GetProductParamInfos();
  } catch (e) {
  } finally {
  }
};

function GetProductParamInfos() {
  productDataLoading.value = true;
  productParamsDataSource.value = [];
  const request = new WrokStationRecordParams();
  request.PageIndex = productDataPageInfo.PageIndex;
  request.PageSize = productDataPageInfo.PageSize;
  request.Conditions = productParamsCheckInfo.value;
  request.guid = localSelectGuid.value;
  axiosgher
    .post("iotJhFms/v1/ProductManage/GetWorkStationRecordParamsInfo", request)
    .then((response) => {
      //设置产线名称
      if (response.data) {
        const result: MiddleReturnInfo<ProudctParamsInfo> = response.data;
        mainPageInfo.Total = result.totalCount;
        productParamsDataSource.value = result.currentPageData;
        productDataPageInfo.Total = response.data.totalCount;
        productParamsDataSource.value;
      }
    })
    .catch((error) => {})
    .finally(() => {
      productDataLoading.value = false;
    });
}

function GetParamNameInfos() {
  axiosgher
    .get("iotMdc/v1/Machine/GetMachineParamInfo")
    .then((response) => {
      //设置产线名称
      if (response.data) {
        proudctParamsInfos.value = response.data;
      }
    })
    .catch((error) => {})
    .finally(() => {
      productDataLoading.value = false;
    });
}
//#endregion

//初始化
onMounted(async () => {
  try {
    GetProductRecordPageList();
    getProductionLineList();
    //getMchineList();
    getSationStateList();
    getProductStateList();
    GetParamNameInfos();
  } catch (e) {
  } finally {
    mainLoading.value = false;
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

const paginationParam = computed(() => ({
  current: productDataPageInfo.PageIndex,
  pageSize: productDataPageInfo.PageSize,
  total: productDataPageInfo.Total,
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

