<template>
  <a-config-provider :locale="zhCN">
    <div class="page">
      <a-page-header class="page-head">
        <!-- <a-button
        class="page-head-button"
        type="primary"
        size="large"
        :icon="h(SearchOutlined)"
        @click="CheckTableInfo"
      >查询</a-button> -->
        <a-button
          class="page-head-button"
          type="primary"
          size="large"
          @click="addProductionInfo"
        >新增产线</a-button>

        <a-button
          class="page-head-button"
          type="primary"
          size="large"
          @click="RobotModalOpen"
        >维护机械手信息</a-button>

      </a-page-header>
      <a-table
        :loading="mainLoading"
        :columns="mainColumns"
        :rowKey="record => record.id"
        :data-source="mainDataSource"
        :scroll="{x:400,y:500}"
        :pagination="pagination"
        class="components-table-demo-nested"
        @change="mainTableChange"
        @expand="mainTableExpand"
      >
        <template #bodyCell="{ column,text, record }">
          <template v-if="mainColumnRecordNames.includes(column.dataIndex)">
            <div>
              <a-input
                v-if="mainEditableData[record.id]"
                v-model:value="mainEditableData[record.id][column.dataIndex]"
                style="margin: -5px 0"
              />
              <template v-else>
                {{ text }}
              </template>
            </div>
          </template>
          <template v-if="column.key === 'operation'">
            <div class="editable-row-operations">
              <span v-if="mainEditableData[record.id]">
                <a-popconfirm
                  title="是否保存?"
                  okText="确定"
                  cancelText="取消"
                  @confirm="saveMainTableData(record.id)"
                  @cancel="cancelMainTableData(record.id)"
                >
                  <a>保存</a>
                </a-popconfirm>
                <a-typography-link @click="cancelMainTableData(record.id)">取消</a-typography-link>
              </span>
              <span v-else>
                <a @click="editMainTableData(record.id)">编辑</a>
                <a @click="addWorkSection(record)">新增工段</a>
                <a-popconfirm
                  title="是否删除?"
                  okText="确定"
                  cancelText="取消"
                  @confirm="deleteMainTableData(record.id)"
                  @cancel="cancelMainTableData(record.id)"
                >
                  <a class="text-del">删除</a>
                </a-popconfirm>
              </span>
            </div>
          </template>
        </template>

        <template #expandedRowRender="{record:parentRecord }">
          <a-table
            :columns="mainInnerColumns"
            :loading="mainInnerLoading"
            :data-source="mainInnerDataSource[parentRecord.id] || []"
            :pagination="false"
          >
            <template #bodyCell="{ column,text,record:childRecord  }">
              <template v-if="mainInnerColumnRecordNames.includes(column.dataIndex)">
                <div>
                  <a-input
                    v-if="mainInnerEditableData[parentRecord.id]?.[childRecord.id]"
                    v-model:value="mainInnerEditableData[parentRecord.id][childRecord.id][column.dataIndex]"
                    style="margin: -5px 0"
                  />
                  <template v-else>
                    {{ text }}
                  </template>
                </div>
              </template>
              <template v-if="column.key === 'operation'">
                <div class="editable-row-operations">
                  <span v-if="mainInnerEditableData[parentRecord.id]?.[childRecord.id]">
                    <a-popconfirm
                      title="是否保存?"
                      okText="确定"
                      cancelText="取消"
                      @confirm="saveMainInnerTableData(parentRecord.id,childRecord.id)"
                      @cancel="cancelMainInnerTableData(parentRecord.id)"
                    >
                      <a>保存</a>
                    </a-popconfirm>
                    <a-typography-link @click="cancelMainInnerTableData(parentRecord.id)">取消</a-typography-link>
                  </span>
                  <span v-else>
                    <a @click="editMainInnerTableData(parentRecord.id,childRecord.id)">编辑</a>
                    <a @click="showModal(childRecord.id)">工序</a>
                    <a-popconfirm
                      title="是否删除?"
                      okText="确定"
                      cancelText="取消"
                      @confirm="deleteMainInnerTableData(parentRecord.id,childRecord.id)"
                      @cancel="cancelMainInnerTableData(parentRecord.id)"
                    >
                      <a class="text-del">删除</a>
                    </a-popconfirm>
                  </span>
                </div>
              </template>
            </template>
          </a-table>
        </template>

      </a-table>

      <a-modal
        v-model:open="openModal"
        width="90%"
        cancelText="取消"
      >
        <template #title>
          <a-button
            class="page-head-button"
            style="margin-right: 5%;"
            type="primary"
            @click="addWorkProcess"
          >新增工序</a-button>
        </template>
        <template #footer>
          <!-- 自定义按钮，隐藏“确定”按钮 -->
        </template>
        <a-table
          :loading="childrenLoading"
          :columns="childrenColumns"
          :rowKey="record => record.id"
          :data-source="childrenDataSource"
          :scroll="{x:200,y:400}"
          :pagination=false
          class="components-table-demo-nested"
          @expand="childrenTableExpand"
        >
          <template #bodyCell="{ column,text, record }">
            <template v-if="childrenColumnRecordNames.includes(column.dataIndex)">
              <div>
                <a-input
                  v-if="childrenEditableData[record.id]"
                  v-model:value="childrenEditableData[record.id][column.dataIndex]"
                  style="margin: -5px 0"
                />
                <template v-else>
                  {{ text }}
                </template>
              </div>
            </template>
            <template v-else-if="column.dataIndex.startsWith('is')">
              <a-checkbox
                v-model:checked="childrenCheckBoxInfos[record.id][column.dataIndex]"
                :disabled=childrenCheckBoxInfos[record.id].disable
              >是否选择</a-checkbox>
            </template>
            <template v-if="column.key === 'operation'">
              <div class="editable-row-operations">
                <span v-if="childrenEditableData[record.id]">
                  <a-popconfirm
                    title="是否保存?"
                    okText="确定"
                    cancelText="取消"
                    @confirm="saveChildrenTableData(record.id)"
                    @cancel="cancelChildrenTableData(record.id)"
                  >
                    <a>保存</a>
                  </a-popconfirm>
                  <a-typography-link @click="cancelChildrenTableData(record.id)">取消</a-typography-link>
                </span>
                <span v-else>
                  <a @click="editChildrenTableData(record.id)">编辑</a>
                  <a @click="addWorkStation(record)">新增工位</a>
                  <a-popconfirm
                    title="是否删除?"
                    okText="确定"
                    cancelText="取消"
                    @confirm="deleteChildrenTableData(record.id)"
                    @cancel="cancelChildrenTableData(record.id)"
                  >
                    <a class="text-del">删除</a>
                  </a-popconfirm>
                </span>
              </div>
            </template>
          </template>

          <template #expandedRowRender="{record:parentRecord}">
            <a-table
              :columns="childrenInnerColumns"
              :loading="childrenInnerLoading"
              :data-source="childrenInnerDataSource[parentRecord.id] || []"
              :pagination="false"
            >
              <template #bodyCell="{ column,text,record:childRecord }">
                <template v-if="childrenInnerColumnRecordNames.includes(column.dataIndex)">
                  <div>
                    <template v-if="column.dataIndex==='loadRobotCode' || column.dataIndex==='unloadRobotCode' ">
                      <a-select
                        style="width: 120px"
                        v-model:value="childrenInnerSelectInfos[childRecord.id][column.dataIndex]"
                        :disabled="childrenInnerSelectInfos[childRecord.id]?.disable"
                        :options="childrenInnerSelectInfos[childRecord.id]?.options"
                      ></a-select>
                    </template>
                    <a-input
                      v-else-if="childrenInnerEditableData[parentRecord.id]?.[childRecord.id]"
                      v-model:value="childrenInnerEditableData[parentRecord.id][childRecord.id][column.dataIndex]"
                      style="margin: -5px 0"
                    />
                    <template v-else>
                      {{ text }}
                    </template>
                  </div>
                </template>

                <template v-if="column.key === 'operation'">
                  <div class="editable-row-operations">
                    <span v-if="childrenInnerEditableData[parentRecord.id]?.[childRecord.id]">
                      <a-popconfirm
                        title="是否保存?"
                        okText="确定"
                        cancelText="取消"
                        @confirm="saveChildrenInnerTableData(parentRecord.id,childRecord.id)"
                        @cancel="cancelChildrenInnerTableData(parentRecord.id)"
                      >
                        <a>保存</a>
                      </a-popconfirm>
                      <a-typography-link @click="cancelChildrenInnerTableData(parentRecord.id)">取消</a-typography-link>
                    </span>
                    <span v-else>
                      <a @click="editChildrenInnerTableData(parentRecord.id,childRecord.id,column)">编辑</a>
                      <a-popconfirm
                        title="是否删除?"
                        okText="确定"
                        cancelText="取消"
                        @confirm="deleteChildrenInnerTableData(parentRecord.id,childRecord.id)"
                        @cancel="cancelChildrenInnerTableData(parentRecord.id)"
                      >
                        <a class="text-del">删除</a>
                      </a-popconfirm>
                    </span>
                  </div>
                </template>
              </template>
            </a-table>
          </template>

        </a-table>
      </a-modal>

      <a-modal
        v-model:open="openEditModal"
        width="1000px"
        title="新增数据"
        okText="保存"
        cancelText="取消"
        @ok="handleEditOk"
      >
        <a-form
          :model="editModalData"
          name="basic"
          ref="editForm"
        >
          <a-form-item
            v-for="(value, key) in editModalData"
            :key="key"
            :label="value.name"
            :name="key"
            v-show="value.show"
            :rules="[{ required: true, message: `Please input your ${key}!` }]"
          >

            <a-checkbox
              v-if="value.checked"
              v-model:checked="value.value"
            ></a-checkbox>
            <a-select
              v-else-if="value.select"
              style="width: 150px;"
              v-model:value="value.value"
              :options="value.selectOptions"
            ></a-select>
            <a-input
              v-else
              v-model:value="value.value"
            />
          </a-form-item>

        </a-form>

      </a-modal>

      <a-modal
        v-model:open="openRobotModal"
        width="1000px"
        okText="保存"
        cancelText="取消"
        @ok="handleEditOk"
      >
        <template #title>
          <a-button
            class="page-head-button"
            style="margin-right: 5%;"
            type="primary"
            @click="addWorkRobot"
          >新增</a-button>
        </template>
        <template #footer>
        </template>
        <a-table
          :loading="robotLoading"
          :columns="robotColumns"
          :rowKey="record => record.id"
          :data-source="robotDataSource"
          :scroll="{x:400,y:500}"
          :pagination="false"
          class="components-table-demo-nested"
          @change="robotTableChange"
          @expand="robotTableExpand"
        >
          <template #bodyCell="{ column,text, record }">
            <template v-if="robotColumnRecordNames.includes(column.dataIndex)">
              <div>
                <a-input
                  v-if="robotEditableData[record.id]"
                  v-model:value="robotEditableData[record.id][column.dataIndex]"
                  style="margin: -5px 0"
                />
                <template v-else>
                  {{ text }}
                </template>
              </div>
            </template>
            <template v-if="column.key === 'operation'">
              <div class="editable-row-operations">
                <span v-if="robotEditableData[record.id]">
                  <a-popconfirm
                    title="是否保存?"
                    okText="确定"
                    cancelText="取消"
                    @confirm="saveRobotTableData(record.id)"
                    @cancel="cancelRobotTableData(record.id)"
                  >
                    <a>保存</a>
                  </a-popconfirm>
                  <a-typography-link @click="cancelRobotTableData(record.id)">取消</a-typography-link>
                </span>
                <span v-else>
                  <a @click="editRobotTableData(record.id)">编辑</a>
                  <a @click="addWorkRobotGeipper(record)">新增夹爪</a>
                  <a-popconfirm
                    title="是否删除?"
                    okText="确定"
                    cancelText="取消"
                    @confirm="deleteRobotTableData(record.id)"
                    @cancel="cancelRobotTableData(record.id)"
                  >
                    <a class="text-del">删除</a>
                  </a-popconfirm>
                </span>
              </div>
            </template>
          </template>

          <template #expandedRowRender="{record:parentRecord }">
            <a-table
              :columns="robotChildrenColumns"
              :loading="robotChildrenLoading"
              :data-source="robotChildrenDataSource[parentRecord.id] || []"
              :pagination="false"
            >
              <template #bodyCell="{ column,text,record:childRecord  }">
                <template v-if="robotChildrenColumnRecordNames.includes(column.dataIndex)">
                  <div>
                    <a-input
                      v-if="robotChildrenEditableData[parentRecord.id]?.[childRecord.id]"
                      v-model:value="robotChildrenEditableData[parentRecord.id][childRecord.id][column.dataIndex]"
                      style="margin: -5px 0"
                    />
                    <template v-else>
                      {{ text }}
                    </template>
                  </div>
                </template>
                <template v-if="column.key === 'operation'">
                  <div class="editable-row-operations">
                    <span v-if="robotChildrenEditableData[parentRecord.id]?.[childRecord.id]">
                      <a-popconfirm
                        title="是否保存?"
                        okText="确定"
                        cancelText="取消"
                        @confirm="saveRobotChildrenTableData(parentRecord.id,childRecord.id)"
                        @cancel="cancelRobotChildrenTableData(parentRecord.id)"
                      >
                        <a>保存</a>
                      </a-popconfirm>
                      <a-typography-link @click="cancelRobotChildrenTableData(parentRecord.id)">取消</a-typography-link>
                    </span>
                    <span v-else>
                      <a @click="editRobotChildrenTableData(parentRecord.id,childRecord.id)">编辑</a>
                      <a-popconfirm
                        title="是否删除?"
                        okText="确定"
                        cancelText="取消"
                        @confirm="deleteRobotChildrenTableData(parentRecord.id,childRecord.id)"
                        @cancel="cancelRobotChildrenTableData(parentRecord.id)"
                      >
                        <a class="text-del">删除</a>
                      </a-popconfirm>
                    </span>
                  </div>
                </template>
              </template>
            </a-table>
          </template>
        </a-table>
      </a-modal>

    </div>
  </a-config-provider>

</template>
<script lang="ts" setup>
import zhCN from "ant-design-vue/es/locale/zh_CN";
import { DownOutlined, SearchOutlined } from "@ant-design/icons-vue";
import type { TableProps, FormInstance, SelectProps } from "ant-design-vue";
import {
  computed,
  UnwrapRef,
  reactive,
  ref,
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
import { titleProps } from "ant-design-vue/es/typography/Title";
import { number } from "echarts";
import { booleanType } from "ant-design-vue/es/_util/type";

const baseProductionLineUrl = "iotJhFms/v1/ProductionLine";
const baseWorkSectionUrl = "iotJhFms/v1/WorkSection";
const baseWorkStationUrl = "iotJhFms/v1/WorkStation";
const baseWorkProcessUrl = "iotJhFms/v1/WorkProcess";
const baseWorkRobotUrl = "iotJhFms/v1/WorkRobot";
const baseWorRobotGripperUrl = "iotJhFms/v1/WorkRobotGripper";
const namespaceBase = "Module.Dao.IotJhFms.";
const filterEditCoumnNames = ["createdDate", "updatedDate", "operation"];
const mainLoading = ref<boolean>(true);
const mainInnerLoading = ref<boolean>(false);
const robotChildrenLoading = ref<boolean>(false);
const childrenLoading = ref<boolean>(true);
const childrenInnerLoading = ref<boolean>(false);
const robotLoading = ref<boolean>(true);
const modalId = ref<string>("0");

const mainPageInfo: PageInfo = reactive({
  PageIndex: 1,
  PageSize: 10,
  Total: 0,
});

//production_line
interface ProductionLine extends MiddleBaseInfo {
  lineCode: string;
  lineName: string;
}
//work_section
interface WorkSection extends MiddleBaseInfo {
  sectionCode: string;
  sectionName: string;
  productionLineId: number;
  orderNo: number;
}
//work_station
interface WorkStation extends MiddleBaseInfo {
  processId: number;
  mid: number;
  stationName: string;
  stationCode: string;
  loadRobotId: number;
  unloadRobotId: number;
  machineSn: string;
  stationQty: number;
}
interface WorkStationCode extends WorkStation {
  loadRobotCode: string;
  unloadRobotCode: string;
}
//work_process
interface WorkProcess extends MiddleBaseInfo {
  processCode: string;
  processName: string;
  isStartProcess: boolean;
  isEndProcess: boolean;
  workSectionId: number;
  predecessorProcessId: number;
  successorProcessId: number;
  orderNo: number;
  isSectionStartProcess: boolean;
  isSectionEndProcess: boolean;
  isSamplingInspection: boolean;
}
//robot
interface WorkRobot extends MiddleBaseInfo {
  robotCode: string;
  robotName: string;
  mid: number;
}

//work_robot_gripper
interface WorkRobotGripper extends MiddleBaseInfo {
  workRobotId: number;
  gripperNo: number;
  //gripperHoldProductSn: string;
  //grabDate: Date;
}

interface WorkProcessCheckInfo {
  disable: boolean;
  isStartProcess: boolean;
  isEndProcess: boolean;
  isSectionStartProcess: boolean;
  isSectionEndProcess: boolean;
  isSamplingInspection: boolean;
}

interface WorkStationSelectInfo {
  disable: boolean;
  loadRobotCode: string;
  options: [{}];
  unloadRobotCode: string;
}

//gettablecolumninfo
interface TableColumnReturnInfo {
  key: string;
  title: string;
  isCondition: boolean;
  queryType: number;
  isLink: boolean;
  visible: boolean;
}
//maintablecolumn
interface TableShowColumnInfo extends TableColumnReturnInfo {
  dataIndex: string;
  align: string;
}

//获取production_line数据
const mainColumns: TableShowColumnInfo[] = reactive([]);
const mainDataSource: ProductionLine[] = reactive([]);
const mainColumnRecordNames: string[] = reactive([]);
const mainEditableData: UnwrapRef<Record<number, ProductionLine>> = reactive(
  {}
);
//workSection
const mainInnerColumns: TableShowColumnInfo[] = reactive([]);
const mainInnerDataSource: Record<number, WorkSection[]> = reactive([]);
const mainInnerColumnRecordNames: string[] = reactive([]);
const mainInnerEditableData: UnwrapRef<
  Record<number, Record<number, WorkSection>>
> = reactive({});
//workprocess
const childrenColumns: TableShowColumnInfo[] = reactive([]);
const childrenDataSource: WorkProcess[] = reactive([]);
const childrenColumnRecordNames: string[] = reactive([]);
const childrenEditableData: UnwrapRef<Record<number, WorkProcess>> = reactive(
  {}
);
const childrenCheckBoxInfos: UnwrapRef<Record<number, WorkProcessCheckInfo>> =
  reactive({});
const childrenInnerSelectInfos: UnwrapRef<
  Record<number, WorkStationSelectInfo>
> = reactive({});
//workstation
const childrenInnerColumns: TableShowColumnInfo[] = reactive([]);
const childrenInnerDataSource: Record<number, WorkStationCode[]> = reactive([]);
const childrenInnerColumnRecordNames: string[] = reactive([]);
const childrenInnerEditableData: UnwrapRef<
  Record<number, Record<number, WorkStationCode>>
> = reactive({});
//workrobot
const robotColumns: TableShowColumnInfo[] = reactive([]);
const robotDataSource = ref<WorkRobot[]>([]);
const robotColumnRecordNames: string[] = reactive([]);
const robotEditableData: UnwrapRef<Record<number, WorkRobot>> = reactive({});
//work_robot_gripper
const robotChildrenColumns: TableShowColumnInfo[] = reactive([]);
const robotChildrenDataSource: Record<number, WorkRobotGripper[]> = reactive(
  []
);
const robotChildrenColumnRecordNames: string[] = reactive([]);
const robotChildrenEditableData: UnwrapRef<
  Record<number, Record<number, WorkRobotGripper>>
> = reactive({});

interface EditModalInfo {
  name: string;
  value: string;
  show: boolean;
  checked: boolean;
  select: boolean;
  selectOptions: any[];
}

const CheckTableInfo = async () => {
  //const data = await GetTableColumnInfo(`${namespaceBase}ProductionLine`);
};

const addProductionInfo = async () => {
  openEditModal.value = true;
  Object.keys(editModalData)?.forEach((key) => {
    delete editModalData[key];
  });
  if (!(mainColumns?.length > 0)) await GetMainTableColumnsName();
  editModalData.saveType = {
    name: "saveType",
    value: "0",
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  mainColumns?.forEach((item) => {
    if (item.visible === true && mainColumnRecordNames.includes(item.key))
      editModalData[item.key] = {
        name: item.title,
        value: "",
        show: true,
        checked: false,
        select: false,
        selectOptions: [],
      };
  });
};

const addWorkSection = async (data: ProductionLine) => {
  openEditModal.value = true;
  Object.keys(editModalData)?.forEach((key) => {
    delete editModalData[key];
  });
  if (!(mainInnerColumns?.length > 0)) await GetMainInnerTableColumnsName();
  editModalData.id = {
    name: "id",
    value: data.id?.toString(),
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  editModalData.saveType = {
    name: "saveType",
    value: "1",
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  mainInnerColumns?.forEach((item) => {
    if (item.visible === true && mainInnerColumnRecordNames.includes(item.key))
      editModalData[item.key] = {
        name: item.title,
        value: "",
        show: true,
        checked: false,
        select: false,
        selectOptions: [],
      };
  });
};

const addWorkRobotGeipper = async (data: ProductionLine) => {
  openEditModal.value = true;
  Object.keys(editModalData)?.forEach((key) => {
    delete editModalData[key];
  });
  if (!(robotChildrenColumns?.length > 0))
    await GetChildrenInnerTableColumnsName();
  editModalData.id = {
    name: "id",
    value: data.id?.toString(),
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  editModalData.saveType = {
    name: "saveType",
    value: "5",
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  robotChildrenColumns?.forEach((item) => {
    if (
      item.visible === true &&
      robotChildrenColumnRecordNames.includes(item.key)
    )
      editModalData[item.key] = {
        name: item.title,
        value: "",
        show: true,
        checked: false,
        select: false,
        selectOptions: [],
      };
  });
};

const addWorkProcess = async () => {
  openEditModal.value = true;
  Object.keys(editModalData)?.forEach((key) => {
    delete editModalData[key];
  });
  if (!(childrenColumns?.length > 0)) await GetChildrenTableColumnsName();
  editModalData.id = {
    name: "id",
    value: modalId.value,
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  editModalData.saveType = {
    name: "saveType",
    value: "2",
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };

  childrenColumns?.forEach((item) => {
    const isCheck = item.key.startsWith("is");
    if (
      item.visible === true &&
      (childrenColumnRecordNames.includes(item.key) || isCheck)
    )
      editModalData[item.key] = {
        name: item.title,
        value: isCheck ? undefined : "",
        show: true,
        checked: isCheck,
        select: false,
        selectOptions: [],
      };
  });
};

const addWorkRobot = async () => {
  openEditModal.value = true;
  Object.keys(editModalData)?.forEach((key) => {
    delete editModalData[key];
  });
  if (!(robotColumns?.length > 0)) await GetRobotTableColumnsName();
  editModalData.saveType = {
    name: "saveType",
    value: "4",
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };

  robotColumns?.forEach((item) => {
    if (item.visible === true && robotColumnRecordNames.includes(item.key))
      editModalData[item.key] = {
        name: item.title,
        value: "",
        show: true,
        checked: false,
        select: false,
        selectOptions: [],
      };
  });
};

const addWorkStation = async (data: WorkStation) => {
  openEditModal.value = true;
  Object.keys(editModalData)?.forEach((key) => {
    delete editModalData[key];
  });
  if (!(childrenInnerColumns?.length > 0))
    await GetChildrenInnerTableColumnsName();

  await GetWorkRobotInfo();
  const robotCodes = robotDataSource.value.map((robot) => robot.robotCode);
  const selectOptions: any[] = [];
  robotCodes?.forEach((item) => {
    selectOptions.push({
      value: item,
      label: item,
    });
  });
  const loadRobotCode = childrenInnerColumns.find(
    (r) => r.key === "loadRobotCode"
  )?.title;
  const unloadRobotCode = childrenInnerColumns.find(
    (r) => r.key === "unloadRobotCode"
  )?.title;
  editModalData.id = {
    name: "id",
    value: data.id?.toString(),
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  editModalData.saveType = {
    name: "saveType",
    value: "3",
    show: false,
    checked: false,
    select: false,
    selectOptions: [],
  };
  editModalData.loadRobotCode = {
    name: loadRobotCode,
    value: "",
    show: true,
    checked: false,
    select: true,
    selectOptions: selectOptions,
  };
  editModalData.unloadRobotCode = {
    name: unloadRobotCode,
    value: "",
    show: true,
    checked: false,
    select: true,
    selectOptions: selectOptions,
  };
  childrenInnerColumns?.forEach((item) => {
    const isRobot =
      item.key === "loadRobotCode" || item.key === "unloadRobotCode";
    if (
      item.visible === true &&
      childrenInnerColumnRecordNames.includes(item.key) &&
      !isRobot
    )
      editModalData[item.key] = {
        name: item.title,
        value: "",
        show: true,
        checked: false,
        select: false,
        selectOptions: [],
      };
  });
};

const editMainTableData = (key: number) => {
  mainEditableData[key] = cloneDeep(
    mainDataSource.filter((item) => key === item.id)[0]
  );
};
const editRobotTableData = (key: number) => {
  robotEditableData[key] = cloneDeep(
    robotDataSource.value.filter((item) => key === item.id)[0]
  );
};
const editChildrenTableData = (key: number) => {
  childrenEditableData[key] = cloneDeep(
    childrenDataSource.filter((item) => key === item.id)[0]
  );
  childrenCheckBoxInfos[Number(key)].disable = false;
};
const saveMainTableData = (key: number) => {
  try {
    mainLoading.value = true;
    const updatedData = mainEditableData[key];
    Update(baseProductionLineUrl, updatedData)
      .then(() => {
        const index = mainDataSource.findIndex((record) => record.id === key);
        if (index !== -1) {
          mainDataSource[index] = updatedData; // 替换为最新的数据
        }
      })
      .catch((e) => {})
      .finally(() => {
        delete mainEditableData[key];
        mainLoading.value = false;
      });
  } catch (e) {}
};
const saveChildrenTableData = (key: number) => {
  try {
    childrenLoading.value = true;
    const updatedData = childrenEditableData[key];
    const checkInfo = childrenCheckBoxInfos[key];
    updatedData.isEndProcess = checkInfo.isEndProcess;
    updatedData.isStartProcess = checkInfo.isStartProcess;
    updatedData.isSamplingInspection = checkInfo.isSamplingInspection;
    updatedData.isSectionEndProcess = checkInfo.isSectionEndProcess;
    updatedData.isSectionStartProcess = checkInfo.isSectionStartProcess;

    Update(baseWorkProcessUrl, updatedData)
      .then(() => {
        const index = childrenDataSource.findIndex(
          (record) => record.id === key
        );
        if (index !== -1) {
          childrenDataSource[index] = updatedData; // 替换为最新的数据
        }
      })
      .catch((e) => {})
      .finally(() => {
        cancelChildrenTableData(key.toString());
        childrenLoading.value = false;
      });
  } catch (e) {}
};
const saveRobotTableData = (key: number) => {
  try {
    robotLoading.value = true;
    const updatedData = robotEditableData[key];
    Update(baseWorkRobotUrl, updatedData)
      .then(() => {
        const index = robotDataSource.value.findIndex(
          (record) => record.id === key
        );
        if (index !== -1) {
          robotDataSource.value[index] = updatedData; // 替换为最新的数据
        }
      })
      .catch((e) => {})
      .finally(() => {
        cancelRobotTableData(key.toString());
        robotLoading.value = false;
      });
  } catch (e) {}
};
const cancelMainTableData = (key: string) => {
  delete mainEditableData[key];
};
const cancelRobotTableData = (key: string) => {
  delete robotEditableData[key];
};
const cancelChildrenTableData = (key: string) => {
  delete childrenEditableData[key];
  childrenCheckBoxInfos[Number(key)].disable = true;
};
const deleteMainTableData = async (key: number) => {
  Delete(baseProductionLineUrl, key).then(async () => {
    await GetMainTableData();
  });
};
const deleteRobotTableData = async (key: number) => {
  Delete(baseWorkRobotUrl, key).then(async () => {
    await GetWorkRobotInfo(true);
  });
};
const deleteChildrenTableData = async (key: number) => {
  Delete(baseWorkProcessUrl, key).then(async () => {
    await GetChildrenTableData(modalId.value);
  });
};
const editMainInnerTableData = (parentId: number, childId: number) => {
  if (!(parentId in mainInnerEditableData)) {
    mainInnerEditableData[parentId] = {};
  }

  mainInnerEditableData[parentId][childId] = cloneDeep(
    mainInnerDataSource[parentId].filter((item) => item.id === childId)[0]
  );
};
const editRobotChildrenTableData = (parentId: number, childId: number) => {
  if (!(parentId in robotChildrenEditableData)) {
    robotChildrenEditableData[parentId] = {};
  }

  robotChildrenEditableData[parentId][childId] = cloneDeep(
    robotChildrenDataSource[parentId].filter((item) => item.id === childId)[0]
  );
};
const editChildrenInnerTableData = (
  parentId: number,
  childId: number,
  column
) => {
  Object.keys(childrenInnerSelectInfos)?.forEach((item) => {
    childrenInnerSelectInfos[item].disable = false;
  });

  if (!(parentId in childrenInnerEditableData)) {
    childrenInnerEditableData[parentId] = {};
  }

  childrenInnerEditableData[parentId][childId] = cloneDeep(
    childrenInnerDataSource[parentId].filter((item) => item.id === childId)[0]
  );
};
const saveMainInnerTableData = (parentId: number, childId: number) => {
  try {
    mainInnerLoading.value = true;
    const updatedData = mainInnerEditableData[parentId][childId];
    Update(baseWorkSectionUrl, updatedData)
      .then(async () => {
        await reFreshMainInnerTable(parentId);
      })
      .catch((e) => {})
      .finally(() => {
        delete mainInnerEditableData[parentId];
        mainInnerLoading.value = false;
      });
  } catch (e) {}
};
const saveRobotChildrenTableData = (parentId: number, childId: number) => {
  try {
    robotChildrenLoading.value = true;
    const updatedData = robotChildrenEditableData[parentId][childId];
    Update(baseWorRobotGripperUrl, updatedData)
      .then(async () => {
        await reFreshRobotChildrenTable(parentId);
      })
      .catch((e) => {})
      .finally(() => {
        delete robotChildrenEditableData[parentId];
        robotChildrenLoading.value = false;
      });
  } catch (e) {}
};
const saveChildrenInnerTableData = (parentId: number, childId: number) => {
  try {
    childrenInnerLoading.value = true;
    const updatedData = childrenInnerEditableData[parentId][childId];
    updatedData.loadRobotId = robotDataSource.value.find(
      (r) => r.robotCode === childrenInnerSelectInfos[childId].loadRobotCode
    ).id;
    updatedData.unloadRobotId = robotDataSource.value.find(
      (r) => r.robotCode === childrenInnerSelectInfos[childId].unloadRobotCode
    ).id;
    Update(baseWorkStationUrl, updatedData)
      .then(async () => {
        await reFreshChildrenInnerTable(parentId);
      })
      .catch((e) => {})
      .finally(() => {
        cancelChildrenInnerTableData(parentId.toString());
        childrenInnerLoading.value = false;
      });
  } catch (e) {}
};
const deleteMainInnerTableData = (parentId: number, childId: number) => {
  try {
    mainInnerLoading.value = true;
    Delete(baseWorkSectionUrl, childId)
      .then(async () => {
        await reFreshMainInnerTable(parentId);
      })
      .catch((e) => {})
      .finally(() => {
        delete mainInnerEditableData[parentId];
        mainInnerLoading.value = false;
      });
  } catch (e) {}
};
const deleteRobotChildrenTableData = (parentId: number, childId: number) => {
  try {
    robotChildrenLoading.value = true;
    Delete(baseWorRobotGripperUrl, childId)
      .then(async () => {
        await reFreshRobotChildrenTable(parentId);
      })
      .catch((e) => {})
      .finally(() => {
        delete robotChildrenEditableData[parentId];
        robotChildrenLoading.value = false;
      });
  } catch (e) {}
};
const deleteChildrenInnerTableData = (parentId: number, childId: number) => {
  try {
    childrenInnerLoading.value = true;
    Delete(baseWorkStationUrl, childId)
      .then(async () => {
        await reFreshChildrenInnerTable(parentId);
      })
      .catch((e) => {})
      .finally(() => {
        cancelChildrenInnerTableData(parentId?.toString());
        childrenInnerLoading.value = false;
      });
  } catch (e) {}
};
const cancelMainInnerTableData = (key: string) => {
  delete mainInnerEditableData[key];
};
const cancelRobotChildrenTableData = (key: string) => {
  delete robotChildrenEditableData[key];
};
const cancelChildrenInnerTableData = (key: string) => {
  delete childrenInnerEditableData[key];
  Object.keys(childrenInnerSelectInfos)?.forEach((item) => {
    childrenInnerSelectInfos[item].disable = true;
  });
};
//row.key必须加，否则会一起展开
const mainTableExpand = async (expanded: boolean, record: ProductionLine) => {
  if (expanded) {
    // 如果展开，加载子表数据
    await reFreshMainInnerTable(record.id);
  }
};
const robotTableExpand = async (expanded: boolean, record: ProductionLine) => {
  if (expanded) {
    // 如果展开，加载子表数据
    await reFreshRobotChildrenTable(record.id);
  }
};
const childrenTableExpand = async (
  expanded: boolean,
  record: ProductionLine
) => {
  if (expanded) {
    // 如果展开，加载子表数据
    await reFreshChildrenInnerTable(record.id);
  }
};

const reFreshMainInnerTable = async (id: number) => {
  mainInnerLoading.value = true;
  try {
    if (!(mainInnerColumns?.length > 0)) await GetMainInnerTableColumnsName();
    await GetMainInnerTableData(id.toString());
  } catch (e) {
  } finally {
    mainInnerLoading.value = false;
  }
};

const reFreshRobotChildrenTable = async (id: number) => {
  robotChildrenLoading.value = true;
  try {
    if (!(robotChildrenColumns?.length > 0))
      await GetRobotChildrenTableColumnsName();
    await GetRobotChildrenTableData(id.toString());
  } catch (e) {
  } finally {
    robotChildrenLoading.value = false;
  }
};

const reFreshChildrenInnerTable = async (id: number) => {
  childrenInnerLoading.value = true;
  try {
    if (!(childrenInnerColumns?.length > 0))
      await GetChildrenInnerTableColumnsName();
    await GetChildrenInnerTableData(id.toString());
  } catch (e) {
  } finally {
    childrenInnerLoading.value = false;
  }
};

async function RobotModalOpen() {
  openRobotModal.value = true;
  try {
    if (!(robotColumns?.length > 0)) await GetRobotTableColumnsName();
    await GetWorkRobotInfo();
  } catch (e) {
  } finally {
    robotLoading.value = false;
  }
}

async function GetRobotTableColumnsName() {
  robotColumns.length = 0;
  robotColumnRecordNames.length = 0;
  const data: TableColumnReturnInfo[] = (
    await GetTableColumnInfo(namespaceBase + "WorkRobot")
  ).filter((x) => x.visible === true);
  data.push({
    title: "操作",
    key: "operation",
    isCondition: false,
    queryType: 0,
    isLink: false,
    visible: true,
  });
  data.forEach((item) => {
    if (!filterEditCoumnNames.includes(item.key))
      robotColumnRecordNames.push(item.key);
    robotColumns.push({
      dataIndex: item.key,
      align: "center",
      ...item,
    });
  });
}

//弹窗
const editForm = ref<FormInstance | null>(null);
const openModal = ref<boolean>(false);
const openRobotModal = ref<boolean>(false);
const openEditModal = ref<boolean>(false);
const editModalData: Record<string, EditModalInfo> = reactive({});
//打开Modal,新增工序

const showModal = async (id: string) => {
  openModal.value = true;
  childrenLoading.value = true;
  try {
    if (!(childrenColumns?.length > 0)) await GetChildrenTableColumnsName();
    await GetChildrenTableData(id);
  } catch (e) {
  } finally {
    childrenLoading.value = false;
    modalId.value = id;
  }
};

const handleOk = (e: MouseEvent) => {
  openModal.value = false;
};
//0:Production,1:worksection,2:workprocess,3:workstation
const handleEditOk = async () => {
  if (!editForm.value) return;
  try {
    // 验证表单
    const result: Record<string, EditModalInfo> =
      await editForm.value.validate();
    if (result) {
      const saveType = result["saveType"];
      switch (saveType.value) {
        case "0":
          {
            const requestData: ProductionLine = {
              lineCode: result["lineCode"].value,
              lineName: result["lineName"].value,
              id: 0,
              createdBy: 0,
              createdDate: new Date(),
              updatedBy: 0,
              updatedDate: new Date(),
              del: 0,
            };
            await Add(baseProductionLineUrl, requestData);
            await GetMainTableData();
          }
          break;
        case "1":
          {
            const id = Number(result["id"].value);
            const requestData: WorkSection = {
              sectionCode: result["sectionCode"].value,
              sectionName: result["sectionName"].value,
              productionLineId: id,
              orderNo: Number(result["orderNo"].value),
              id: 0,
              createdBy: 0,
              createdDate: new Date(),
              updatedBy: 0,
              updatedDate: new Date(),
              del: 0,
            };
            await Add(baseWorkSectionUrl, requestData);
            await reFreshMainInnerTable(id);
          }
          break;
        case "2":
          {
            const requestData: WorkProcess = {
              processCode: result["processCode"].value,
              processName: result["processName"].value,
              isStartProcess: Boolean(result["isStartProcess"].value),
              isEndProcess: Boolean(result["isEndProcess"].value),
              workSectionId: Number(result["id"].value),
              orderNo: Number(result["orderNo"].value),
              isSectionStartProcess: Boolean(
                result["isSectionStartProcess"].value
              ),
              isSectionEndProcess: Boolean(result["isSectionEndProcess"].value),
              isSamplingInspection: Boolean(
                result["isSamplingInspection"].value
              ),
              predecessorProcessId: 0,
              successorProcessId: 0,
              id: 0,
              createdBy: 0,
              createdDate: new Date(),
              updatedBy: 0,
              updatedDate: new Date(),
              del: 0,
            };
            await Add(baseWorkProcessUrl, requestData);
            await GetChildrenTableData(modalId.value);
          }
          break;
        case "3":
          {
            const id = Number(result["id"].value);
            const loadRobotId = robotDataSource.value.find(
              (r) => r.robotCode === result["loadRobotCode"].value
            )?.id;
            const unloadRobotId = robotDataSource.value.find(
              (r) => r.robotCode === result["unloadRobotCode"].value
            )?.id;

            const requestData: WorkStation = {
              stationName: result["stationName"].value,
              stationCode: result["stationCode"].value,
              machineSn: result["machineSn"].value,
              processId: id,
              mid: Number(result["mid"].value),
              loadRobotId: loadRobotId,
              unloadRobotId: unloadRobotId,
              id: 0,
              createdBy: 0,
              createdDate: new Date(),
              updatedBy: 0,
              updatedDate: new Date(),
              del: 0,
            };
            await Add(baseWorkStationUrl, requestData);
            await reFreshChildrenInnerTable(id);
          }
          break;
        case "4":
          {
            const requestData: WorkRobot = {
              robotName: result["robotName"].value,
              robotCode: result["robotCode"].value,
              mid: Number(result["mid"].value),
              id: 0,
              createdBy: 0,
              createdDate: new Date(),
              updatedBy: 0,
              updatedDate: new Date(),
              del: 0,
            };
            await Add(baseWorkRobotUrl, requestData);
            await GetWorkRobotInfo(true);
          }
          break;
        case "5":
          {
            const id = Number(result["id"].value);
            const requestData: WorkRobotGripper = {
              gripperNo: Number(result["gripperNo"].value),
              workRobotId: id,
              id: 0,
              createdBy: 0,
              createdDate: new Date(),
              updatedBy: 0,
              updatedDate: new Date(),
              del: 0,
            };
            await Add(baseWorRobotGripperUrl, requestData);
            await reFreshRobotChildrenTable(id);
          }
          break;
      }
    }
  } catch (error) {
    console.log("Form validation failed:", error);
  } finally {
    openEditModal.value = false;
  }
};

const mainTableChange = async (e) => {
  mainPageInfo.PageIndex = e.current;
  mainPageInfo.PageSize = e.pageSize;
  try {
    mainLoading.value = true;
    await GetMainTableColumnsName();
    await GetMainTableData();
  } catch (e) {
  } finally {
    mainLoading.value = false;
  }
};

const robotTableChange = async (e) => {
  mainPageInfo.PageIndex = e.current;
  mainPageInfo.PageSize = e.pageSize;
  try {
    mainLoading.value = true;
    await GetMainTableColumnsName();
    await GetMainTableData();
  } catch (e) {
  } finally {
    mainLoading.value = false;
  }
};

//获取主表数据
async function GetMainTableData(conditions: MiddleCheckInfo[] = []) {
  mainDataSource.length = 0;
  const requestData = new MiddlePageCheckInfo();
  requestData.PageIndex = mainPageInfo.PageIndex;
  requestData.PageSize = mainPageInfo.PageSize;
  requestData.Conditions = conditions;
  const mainTableDatas: MiddleReturnInfo<ProductionLine> = await SelectByPage(
    baseProductionLineUrl,
    requestData
  );
  if (mainTableDatas) {
    mainPageInfo.Total = mainTableDatas.totalCount;
    mainTableDatas.currentPageData?.forEach((item) => {
      mainDataSource.push(item);
    });
  }
}

//获取workprocess数据
async function GetChildrenTableData(id: string) {
  Object.keys(childrenCheckBoxInfos)?.forEach((key) => {
    delete childrenCheckBoxInfos[key];
  });
  childrenDataSource.length = 0;
  const requestData = new MiddleCheckInfo();
  requestData.Name = "workSectionId";
  requestData.Type = MiddleType.Value;
  requestData.Value = id;
  requestData.OrderBy = true;
  requestData.Desc = true;
  const childrenTableDatas: WorkProcess[] = await Select(baseWorkProcessUrl, [
    requestData,
  ]);
  if (childrenTableDatas) {
    childrenTableDatas?.forEach((item) => {
      childrenDataSource.push(item);
      childrenCheckBoxInfos[item.id] = {
        disable: true,
        isEndProcess: item.isEndProcess,
        isSamplingInspection: item.isSamplingInspection,
        isSectionEndProcess: item.isSectionEndProcess,
        isSectionStartProcess: item.isSectionStartProcess,
        isStartProcess: item.isStartProcess,
      };
    });
  }
}

//获取workstation数据
//获取workprocess数据
async function GetChildrenInnerTableData(id: string) {
  if (id in childrenInnerDataSource) childrenInnerDataSource[id].length = 0;
  else childrenInnerDataSource[id] = [];
  Object.keys(childrenInnerSelectInfos)?.forEach((key) => {
    delete childrenInnerSelectInfos[key];
  });

  const requestData = new MiddleCheckInfo();
  requestData.Name = "processId";
  requestData.Type = MiddleType.Value;
  requestData.Value = id;
  requestData.OrderBy = true;
  requestData.Desc = true;
  const childrenInnerTableDatas: WorkStationCode[] = await Select(
    baseWorkStationUrl,
    [requestData]
  );
  await GetWorkRobotInfo();

  if (childrenInnerTableDatas) {
    childrenInnerTableDatas?.forEach((item) => {
      item.loadRobotCode = robotDataSource.value.find(
        (r) => r.id == item.loadRobotId
      )?.robotCode;
      item.unloadRobotCode = robotDataSource.value.find(
        (r) => r.id == item.unloadRobotId
      )?.robotCode;
      childrenInnerDataSource[id].push(item);

      //选择器配置
      const childId = item.id.toString();
      if (!(childId in childrenInnerSelectInfos)) {
        childrenInnerSelectInfos[childId] = {};
      }
      childrenInnerSelectInfos[childId].disable = true;
      const robotCodes = robotDataSource.value.map((robot) => robot.robotCode);
      childrenInnerSelectInfos[childId].options = [];
      robotCodes?.forEach((item) => {
        childrenInnerSelectInfos[childId].options.push({
          value: item,
          label: item,
        });
      });

      childrenInnerSelectInfos[childId].loadRobotCode = item.loadRobotCode;
      childrenInnerSelectInfos[childId].unloadRobotCode = item.unloadRobotCode;
    });
    console.log(childrenInnerSelectInfos, 56);
  }
}

//获取主表的子表数据
async function GetMainInnerTableData(id: string) {
  if (id in mainInnerDataSource) mainInnerDataSource[id].length = 0;
  else mainInnerDataSource[id] = [];
  const requestData = new MiddleCheckInfo();
  requestData.Name = "ProductionLineId";
  requestData.Type = MiddleType.Value;
  requestData.Value = id;
  requestData.OrderBy = true;
  requestData.Desc = true;
  const mainInnerTableDatas: WorkSection[] = await Select(baseWorkSectionUrl, [
    requestData,
  ]);
  if (mainInnerTableDatas) {
    mainInnerTableDatas?.forEach((item) => {
      mainInnerDataSource[id].push(item);
    });
  }
}

async function GetRobotChildrenTableData(id: string) {
  if (id in robotChildrenDataSource) robotChildrenDataSource[id].length = 0;
  else robotChildrenDataSource[id] = [];
  const requestData = new MiddleCheckInfo();
  requestData.Name = "WorkRobotId";
  requestData.Type = MiddleType.Value;
  requestData.Value = id;
  requestData.OrderBy = true;
  requestData.Desc = true;
  const robotChildrenTableDatas: WorkSection[] = await Select(
    baseWorRobotGripperUrl,
    [requestData]
  );
  if (robotChildrenTableDatas) {
    robotChildrenTableDatas?.forEach((item) => {
      robotChildrenDataSource[id].push(item);
    });
  }
}

async function GetMainTableColumnsName() {
  mainColumns.length = 0;
  mainColumnRecordNames.length = 0;
  const data: TableColumnReturnInfo[] = (
    await GetTableColumnInfo(namespaceBase + "ProductionLine")
  ).filter((x) => x.visible === true);
  data.push({
    title: "操作",
    key: "operation",
    isCondition: false,
    queryType: 0,
    isLink: false,
    visible: true,
  });
  data.forEach((item) => {
    if (!filterEditCoumnNames.includes(item.key))
      mainColumnRecordNames.push(item.key);
    mainColumns.push({
      dataIndex: item.key,
      align: "center",
      ...item,
    });
  });
}

async function GetWorkRobotInfo(isRefesh: boolean = false) {
  if (!(robotDataSource.value?.length > 0) || isRefesh) {
    const data: WorkRobot[] = await SelectAll(baseWorkRobotUrl);
    robotDataSource.value = data;
  }
}

async function GetChildrenTableColumnsName() {
  childrenColumns.length = 0;
  childrenColumnRecordNames.length = 0;
  Object.keys(childrenCheckBoxInfos)?.forEach((key) => {
    delete childrenCheckBoxInfos[key];
  });
  const data: TableColumnReturnInfo[] = (
    await GetTableColumnInfo(namespaceBase + "WorkProcess")
  ).filter((x) => x.visible === true);
  data.push({
    title: "操作",
    key: "operation",
    isCondition: false,
    queryType: 0,
    isLink: false,
    visible: true,
  });
  data.forEach((item) => {
    const isCheckBox = item.key.startsWith("is");
    if (!filterEditCoumnNames.includes(item.key) && !isCheckBox)
      childrenColumnRecordNames.push(item.key);
    childrenColumns.push({
      dataIndex: item.key,
      align: "center",
      ...item,
    });
  });
}

async function GetMainInnerTableColumnsName() {
  mainInnerColumns.length = 0;
  mainInnerColumnRecordNames.length = 0;
  const data: TableColumnReturnInfo[] = (
    await GetTableColumnInfo(namespaceBase + "WorkSection")
  ).filter((x) => x.visible === true);
  data.push({
    title: "操作",
    key: "operation",
    isCondition: false,
    queryType: 0,
    isLink: false,
    visible: true,
  });
  data.forEach((item) => {
    if (!filterEditCoumnNames.includes(item.key))
      mainInnerColumnRecordNames.push(item.key);
    mainInnerColumns.push({
      dataIndex: item.key,
      align: "center",
      ...item,
    });
  });
}

async function GetRobotChildrenTableColumnsName() {
  robotChildrenColumns.length = 0;
  robotChildrenColumnRecordNames.length = 0;
  const data: TableColumnReturnInfo[] = (
    await GetTableColumnInfo(namespaceBase + "WorkRobotGripper")
  ).filter((x) => x.visible === true);
  data.push({
    title: "操作",
    key: "operation",
    isCondition: false,
    queryType: 0,
    isLink: false,
    visible: true,
  });
  data.forEach((item) => {
    if (!filterEditCoumnNames.includes(item.key))
      robotChildrenColumnRecordNames.push(item.key);
    robotChildrenColumns.push({
      dataIndex: item.key,
      align: "center",
      ...item,
    });
  });
}

async function GetChildrenInnerTableColumnsName() {
  childrenInnerColumns.length = 0;
  childrenInnerColumnRecordNames.length = 0;
  const data: TableColumnReturnInfo[] = (
    await GetTableColumnInfo(namespaceBase + "WorkStation")
  ).filter((x) => x.visible === true);

  const loadRobotCode = data.find((r) => r.key === "loadRobotId");
  if (loadRobotCode) {
    data.push({
      title: loadRobotCode.title,
      key: "loadRobotCode",
      isCondition: false,
      queryType: 0,
      isLink: false,
      visible: true,
    });
  }
  const unloadRobotCode = data.find((r) => r.key === "unloadRobotId");
  if (unloadRobotCode) {
    data.push({
      title: unloadRobotCode.title,
      key: "unloadRobotCode",
      isCondition: false,
      queryType: 0,
      isLink: false,
      visible: true,
    });
  }

  data.push({
    title: "操作",
    key: "operation",
    isCondition: false,
    queryType: 0,
    isLink: false,
    visible: true,
  });

  data.forEach((item) => {
    const isNotRobot =
      item.key !== "loadRobotId" && item.key !== "unloadRobotId";
    if (!filterEditCoumnNames.includes(item.key) && isNotRobot)
      childrenInnerColumnRecordNames.push(item.key);
    if (isNotRobot) {
      childrenInnerColumns.push({
        dataIndex: item.key,
        align: "center",
        ...item,
      });
    }
  });
}

//初始化
onMounted(async () => {
  try {
    await GetMainTableColumnsName();
    await GetMainTableData();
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
</script>



<style lang="less" scoped>
.page {
  background-color: rgb(241, 237, 237);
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
</style>

