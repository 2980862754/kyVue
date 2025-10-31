<template>
  <div class="page">
    <div class="page-left">
      <div class="page-left-top">
        <Button :style="{ border: button_type === 2 ? '2px solid black' : '1px solid black' }" @click="clickStation"
          icon="location">位置</Button>
        <Button :style="{ border: button_type === 1 ? '2px solid black' : '1px solid black' }" @click="button_type = 1"
          icon="type">类型</Button>
      </div>

      <!-- 设备类型 -->
      <div class="page-left-top" v-if="button_type == 1">
        <Select v-model="departmentSearch" clearable filterable @on-change="changge" placeholder="搜索设备">
          <Option v-for="(item, index) in drop_down_selection_type" :value="item.typeName" :label="item.typeName"
            :key="index"></Option>
        </Select>
      </div>
      <div class="page-left-top" v-if="button_type == 1" style="height: 40px;margin-bottom: 10px;">
        <Button @click="newly_added_root_node" type="primary" style="width: 100%;" icon="add">新增根节点</Button>
      </div>
      <div class="page-data-bodys" v-if="button_type == 1">
        <Spin size="large" fix :show="treeloding" v-if="treeloding"></Spin>
        <TreeComponent :data="equipment_type_structure_tree" style="flex: 1;overflow-y: auto; width: 100%;"
          @toggle-expand="handleToggleExpand" @add-node="handleAddNodeTWO" @edit-node="handleEditNodeTWO"
          @delete-node="handleDeleteNodeTWO" @select-node="TypehandleSelectNode"></TreeComponent>
      </div>

      <!-- 设备位置 -->
      <div class="page-left-top" v-if="button_type == 2">
        <Select v-model="departmentSearch" clearable filterable @on-change="changge" placeholder="搜索位置">
          <Option v-for="(item, index) in device_location_menu" :value="item.id" :label="item.locationName"
            :key="index"></Option>
        </Select>
      </div>
      <div class="page-left-top" v-if="button_type == 2" style="height: 40px;margin-bottom: 10px;">
        <Button type="primary" style="width: 100%;" icon="add" @click="newly_added_root_node">新增根节点</Button>
      </div>
      <div class="page-data-bodys" v-if="button_type == 2">
        <Spin size="large" fix :show="treelodingTwo" v-if="treelodingTwo"></Spin>
        <TreeComponent style="height: 75%;overflow-y: auto; width: 100%;" :loading="treelodingTwo"
          :data="device_location_tree" @toggle-expand="handleToggleExpand" @add-node="handleAddNode"
          @edit-node="handleEditNode" @delete-node="handleDeleteNode" @select-node="handleSelectNode"></TreeComponent>
      </div>

    </div>
    <div class="page-right">
      <div class="header">
        <div class="Seach-Line">
          <div class="filter">
            <label for="">设备编号：</label>
            <Input size="small" clearable v-model="seachInput.deviceNumber"></Input>
          </div>
          <div class="filter">
            <label for="">设备名称：</label>
            <Input size="small" clearable v-model="seachInput.deviceName"></Input>
          </div>
          <div class="filter">
            <label for="">通道号：</label>
            <InputNumber size="small" :max="10" :min="1" clearable v-model="seachInput.channel"></InputNumber>
          </div>
          <div class="filterTime" style="width: 350px;">
            <label for="">创建日期：</label>
            <DatePicker size="small" id="日期" type="datetimerange" :value="DateRg" confirm transfer placeholder=""
              format="yyyy-MM-dd" style="width: 200px;" @on-change="selectime"></DatePicker>
          </div>
        </div>
        <div class="Button-Line">
          <div class="filter-button">
            <Button type="primary" icon="ios-search" @click="search()">查询</Button>
            <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
            <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
            <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
            <Button type="primary" icon="ios-cloud-download" @click="downloadTemplate()">下载模板</Button>
            <Button type="primary" icon="ios-cloud-upload" @click="importData()">导入</Button>
            <Button type="primary" icon="ios-cloud-download" @click="exportData()">导出</Button>
          </div>
        </div>
      </div>
      <div class="body" ref="bodyBase" style="padding-bottom: 0;">
        <Table size="small" :height="tableHeight" :loading="tableloading" @on-current-change="handleRowChange"
          @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
          class="tableClass">
          <!-- <template #action="{ row, index }">
            <Button type="info" size="small" style="margin-right: 5px" @click="setParamterConfig(row)">参数配置</Button>
          </template> -->
        </Table>
        <!-- <div class="page_fy">
          <div class="pages">
            <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
              @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
          </div>
        </div> -->

        <div class="page_paging" ref="pagePaging">
          <div class="pages">
            <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
              @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
          </div>
        </div>
      </div>
    </div>
    <!-- 设备添加/修改弹窗 -->
    <!-- 设备添加/修改弹窗 -->
    <Modal v-model="deviceModal" :title="deviceModalTitle" :loading="deviceLoading" :width="700">
      <div class="modal-body" style="height:350px;">
        <div class="modal-body-right">
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备编号：</label>
              <div class="modal-Inputs">
                <Input size="small" clearable v-model="deviceFormData.machineSn"></Input>
              </div>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备名称：</label>
              <div class="modal-Inputs">
                <Input size="small" clearable v-model="deviceFormData.machineName"></Input>
              </div>
            </div>


          </div>


          <div class="modal-body-line">

            <div class="modal-filter">
              <label for=""><i>*</i>通道号：</label>
              <div class="modal-Inputs">
                <InputNumber :max="10" :min="1" size="small" clearable v-model="deviceFormData.channel"></InputNumber>
              </div>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>工序：</label>
              <div class="modal-Inputs">
                <Select filterable size="small" v-model="deviceFormData.process_stdId">
                  <Option v-for="standard, index in standard_process_menu" :key="standard.id"
                    :value="standard.id">{{
                      standard.processName }}</Option>
                </Select>
              </div>
            </div>

          </div>


          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>责任人：</label>
              <div class="modal-Inputs">
                <Select filterable size="small" v-model="deviceFormData.userId">
                  <Option v-for="user in userList" :key="user.id" :value="user.id">{{ user.name }}</Option>
                </Select>
              </div>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>安装位置：</label>
              <div class="modal-Inputs">

                <Cascader size="small" v-model="deviceFormData.machineLocationId" :data="device_location_tree_menu">
                </Cascader>

              </div>
            </div>
            <!-- <div class="modal-filter">
              <label for=""><i>*</i>控制型号：</label>
              <div class="modal-Inputs">
                <Select filterable size="small" v-model="deviceFormData.machineControllerId">
                  <Option v-for="controller, index in controller_dropdown_menu" :key="controller.id"
                    :value="controller.id">{{
                      controller.controllerName }}</Option>
                </Select>
              </div>
            </div> -->
          </div>
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备类型：</label>
              <div class="modal-Inputs">
                <Cascader size="small" v-model="deviceFormData.machineTypeId"
                  :data="drop_down_selection_of_device_type">
                </Cascader>
              </div>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备等级：</label>
              <div class="modal-Inputs">
                <Select filterable size="small" v-model="deviceFormData.machineClassId">
                  <Option v-for="classItem, index in equipment_level_dropdown_menu" :key="classItem.id"
                    :value="classItem.id">{{ classItem.className }}
                  </Option>
                </Select>
              </div>
            </div>
          </div>
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备型号：</label>
              <div class="modal-Inputs">
                <Input size="small" clearable v-model="deviceFormData.machineModel"></Input>
              </div>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>制造商：</label>
              <div class="modal-Inputs">
                <Select filterable size="small" v-model="deviceFormData.machineManufacturerId">
                  <Option v-for="manufacturer, index in manufacturer_dropdown_menu" :key="manufacturer.id"
                    :value="manufacturer.id">{{
                      manufacturer.supplierName }}</Option>
                </Select>
              </div>
            </div>
          </div>
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>经销商：</label>
              <div class="modal-Inputs">
                <Select filterable size="small" v-model="deviceFormData.machineDistributorId">
                  <Option v-for="distributor, index in manufacturer_dropdown_menu" :key="distributor.id"
                    :value="distributor.id">{{
                      distributor.supplierName }}</Option>
                </Select>
              </div>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>出厂编号：</label>
              <div class="modal-Inputs">
                <Input size="small" clearable v-model="deviceFormData.manufacturingSn"></Input>
              </div>
            </div>
          </div>
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>制造日期：</label>
              <div class="modal-Inputs">
                <DatePicker size="small" v-model="deviceFormData.manufacturingDate" type="date"></DatePicker>
              </div>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>入固日期：</label>
              <div class="modal-Inputs">
                <DatePicker size="small" v-model="deviceFormData.assetEntryDate" type="date"></DatePicker>
              </div>
            </div>
          </div>

        </div>
      </div>
      <template #footer>
        <Button @click="this.deviceModal = false">取消</Button>
        <Button type="primary" v-if="deviceModalTitle === '添加设备'" :loading="deviceAddButton"
          @click="deviceModalAdd">添加</Button>
        <Button type="primary" v-if="deviceModalTitle === '修改设备'" :loading="deviceAddButton"
          @click="deviceModalSave">保存</Button>
      </template>
    </Modal>
    <!-- 位置/修改弹窗 -->
    <Modal v-model="modal2" :title="modal_title2" :loading="loading" :width="400">
      <div class="modal-body" style="height: 80px;">
        <div class="modal-body-right">
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>名称：</label>
              <Input size="small" v-model="addmodel.locationName"></Input>
            </div>
          </div>
          <div class="modal-body-line">
            <div class="modal-filter">
              <label for=""><i>*</i>编码：</label>
              <Input size="small" v-model="addmodel.locationCode" placeholder=""></Input>
            </div>
          </div>

        </div>

      </div>
      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>
        <Button type="primary" v-if="modal_title2 === '位置添加'" :loading="add_button2" @click="addposition">添加</Button>
        <Button type="primary" v-if="modal_title2 === '类型添加'" :loading="add_button2" @click="addpositionTWO">添加</Button>
        <Button type="primary" v-if="modal_title2 === '位置修改'" :loading="add_button2" @click="updataposition">保存</Button>
        <Button type="primary" v-if="modal_title2 === '类型修改'" :loading="add_button2"
          @click="updatapositionTWO">保存</Button>
      </template>
    </Modal>

    <!-- 参数配置 -->
    <Modal v-model="equipmentParamModal" title="设备参数配置" :loading="loading" :width="700">
      <div class="modal-body content" style="height: 200px; overflow-y: auto;">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>主轴转速上限：</label>
              <Input size="small" clearable v-model="equipmentParamData.spindleSpeedUpper"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>主轴转速下限：</label>
              <Input size="small" clearable v-model="equipmentParamData.spindleSpeedLower"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>主轴倍率上限：</label>
              <Input size="small" clearable v-model="equipmentParamData.spindleRatioUpper"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>主轴倍率下限：</label>
              <Input size="small" clearable v-model="equipmentParamData.spindleRatioLower"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>进给倍率上限：</label>
              <Input size="small" clearable v-model="equipmentParamData.feedRatioUpper"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>进给倍率下限：</label>
              <Input size="small" clearable v-model="equipmentParamData.feedRatioLower"></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.equipmentParamModal = false">取消</Button>
        <Button type="primary" @click="saveEquipmentParam">保存</Button>
        <Button @click="resetEquipmentParam">重置</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { resolveComponent } from 'vue'
import TreeComponent from '../../components/lmtree.vue';
import { InputNumber } from 'view-ui-plus';

export default {
  components: {
    TreeComponent
  },
  data() {
    return {
      button_type: 2, //2为位置 1为 类型
      treeloding: false,
      equipmentParamData: {
        spindleSpeedUpper: "3000",
        spindleSpeedLower: "500",
        spindleRatioUpper: "120%",
        spindleRatioLower: "80%",
        feedRatioUpper: "150%",
        feedRatioLower: "50%"
      },
      equipmentParamModal: false,
      treelodingTwo: false,
      tableloading: false,
      tableColumns: [
        { title: "位置", key: "machineLocationName", align: "center", width: 200 },
        { title: "类型", key: "machineTypeName", align: "center", width: 100 },
        { title: "设备编号", key: "machineSn", align: "center", width: 150 },
        { title: "设备名称", key: "machineName", align: "center", width: 180 },
        { title: "工序名称", key: "process_stdName", align: "center", width: 180 },
        { title: "通道号", key: "channel", align: "center", width: 80 },
        { title: "设备等级", key: "machineClassName", align: "center", width: 100 },
        { title: "设备型号", key: "machineModel", align: "center", width: 120 },
        { title: "生产商", key: "machineManufacturerName", align: "center", width: 150 },
        { title: "销售商", key: "machineDistributorName", align: "center", width: 150 },
        { title: "出厂编号", key: "manufacturingSn", align: "center", width: 150 },
        { title: "图片", key: "imgId", align: "center", width: 100 },
        { title: "创建时间", key: "createdDate", align: "center", minWidth: 180 },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [

      ],
      tableRow: [], // 当前选中的行
      addmodel: {
        locationCode: '',
        locationName: '',
        pid: 0,

      },
      seachInput: {
        deviceNumber: "",
        deviceName: "",
        channel: null,
        MachineLocationId: 0,
        MachineTypeId: 0,
      },
      equipment_type_structure_tree: [], //设备类型结构树
      device_location_tree: [], //设备位置树结构
      department_list: [], //部门数据
      departmentSearch: 0, //部门搜索
      modal2: false,
      modal_title2: "",
      add_button2: false, //按钮防抖
      deviceModal: false,
      deviceModalTitle: "",
      deviceLoading: false,
      deviceAddButton: false,
      deviceFormData: {
        machineSn: '',
        machineName: '',
        channel: 1,
        userId: 1,
        // machineControllerId: 0,
        machineTypeId: 0,
        machineClassId: 0,
        machineModel: '',
        machineManufacturerId: 0,
        machineDistributorId: 0,
        manufacturingSn: '',
        manufacturingDate: '',
        assetEntryDate: '',
        machineLocationId: 0,
        process_stdId:0,
      },
      controller_dropdown_menu: [], //控制器下拉框
      equipment_level_dropdown_menu: [], //设备等级下拉框
      manufacturer_dropdown_menu: [], //制造商下拉选择
      standard_process_menu: [],//标准工序下拉框

      drop_down_selection_of_device_type: [],//设备类型下拉树选择
      device_location_menu: [],//设备类型下拉框
      drop_down_selection_type: [],//设备类型下拉选择
      device_location_tree_menu: [],//设备位置下拉选择
      DateRg: [],
      start_time: '',
      end_time: '',
      queryTree: {
        Name: '',
      },
      tableHeight: 0,
    };
  },
  mounted() {

    this.calculateTableHeight();
    this.departmentTree();

    this.search();
    this.GetInits();
  },
  created() {

  },
  methods: {
    calculateTableHeight() {


      this.$nextTick(() => {
        // 获取DOM元素
        const bodyBase = this.$refs.bodyBase;
        const pagePaging = this.$refs.pagePaging;

        if (!bodyBase || !pagePaging) return;

        // 计算body_base的高度和内边距
        const bodyBaseHeight = bodyBase.offsetHeight;



        const bodyBaseStyle = window.getComputedStyle(bodyBase);
        const bodyBasePaddingTop = parseInt(bodyBaseStyle.paddingTop) || 0;
        const bodyBasePaddingBottom = parseInt(bodyBaseStyle.paddingBottom) || 0;

        // 计算分页区域的总高度（包含外边距）
        const pagePagingHeight = pagePaging.offsetHeight;  //分页高度
        const pagePagingStyle = window.getComputedStyle(pagePaging);
        const pagePagingMarginTop = parseInt(pagePagingStyle.marginTop) || 0;
        const pagePagingMarginBottom = parseInt(pagePagingStyle.marginBottom) || 0;
        const pagePagingTotalHeight = pagePagingHeight + pagePagingMarginTop + pagePagingMarginBottom;

        // 计算表格最终高度
        this.tableHeight = bodyBaseHeight -
          pagePagingTotalHeight -
          bodyBasePaddingTop -
          bodyBasePaddingBottom;


        console.log(this.tableHeight);

        // 确保表格有最小高度
        if (this.tableHeight < 100) {
          this.tableHeight = 100;
        }
      });
    },

    newly_added_root_node() {
      if (this.button_type === 2) {
        this.modal_title2 = "位置添加";
        this.modal2 = true;
        this.addmodel = {
          locationCode: '',
          locationName: '',
          pid: 0
        }
      } else {
        this.modal_title2 = "类型添加";
        this.modal2 = true;
        this.addmodel = {
          typeCode: '',
          typeName: '',
          pid: 0
        }
      }

    },
    GetInits() { //初始化 

      // 控制器型号下拉框
      this.controller_model_dropdown_data();
      // 设备等级下拉框
      this.device_level_dropdown_data();
      // 设备类型下拉框
      this.equipment_type_select_data();
      // 设备位置下拉框
      this.position_type_select_data();


      // 制造商下拉框
      this.manufacturer_dropdown_data();

      //工序下拉框
      this.standard_process_menu_data();
      // 设备类型结构树
      this.equipment_type_structure_tree_data();

      // 设备位置树结构
      this.device_location_tree_data();
    },

    // 设备类型下拉框
    equipment_type_select_data() {
      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        },
        {
          name: "TypeCode",
          type: "FuzzyValue",
          value: "",
          orderBy: true,
          desc: true
        },
      ]
      this.$axiosgher.post("iotMdc/v1/MachineType/GetList", data).then((response) => {

        this.drop_down_selection_type = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },

    // 位置下拉框
    position_type_select_data() {
      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }

      ]
      this.$axiosgher.post("iotMdc/v1/MachineLocation/GetList", data).then((response) => {

        this.device_location_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },
    setParamterConfig(row) {
      this.equipmentParamModal = true;
      console.log("setParamterConfig", row);
    },

    // 处理添加节点事件
    handleAddNodeTWO(node) {
      this.modal2 = true;
      this.modal_title2 = '类型添加';

      this.addmodel = {
        locationCode: '',
        locationName: '',
        pid: 0
      }

      this.addmodel.pid = node.id;

    },
    // 处理编辑节点事件
    handleEditNodeTWO(node) {

      this.modal2 = true;
      this.modal_title2 = '类型修改';
      console.log(node);

      this.addmodel.pid = node.pid;
      this.addmodel.id = node.id;
      this.addmodel.locationCode = node.typeCode;
      this.addmodel.locationName = node.typeName;

    },
    // 处理删除节点事件
    handleDeleteNodeTWO(node) {



      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {

          this.addmodel.pid = node.pid;
          this.addmodel.id = node.id;
          this.addmodel.locationCode = node.locationCode;
          this.addmodel.locationName = node.locationName;
          var params = {
            ...this.addmodel
          };

          this.$axiosgher
            .get("iotMdc/v1/MachineType/Delete",
              { params }
            )
            .then((response) => {
              this.$Message.success("操作成功");

              // 设备类型结构树
              this.equipment_type_structure_tree_data();

              // 设备位置树结构
              this.device_location_tree_data();

            })
            .finally(() => {
              this.$Modal.remove();
            });



        },
      });
    },
    // 添加位置
    addpositionTWO() {
      var data = {
        typeName: this.addmodel.locationName,
        typeCode: this.addmodel.locationCode,
        id: this.addmodel.id,
        pid: this.addmodel.pid,
      };
      this.add_button2 = true;
      this.$axiosgher
        .post("iotMdc/v1/MachineType/Add",
          data
        )
        .then((response) => {
          this.$Message.success("操作成功");
          this.modal2 = false;

          // 设备类型结构树
          this.equipment_type_structure_tree_data();

          // 设备位置树结构
          this.device_location_tree_data();

        })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    // 修改位置
    updatapositionTWO() {
      var data = {
        typeName: this.addmodel.locationName,
        typeCode: this.addmodel.locationCode,
        id: this.addmodel.id,
        pid: this.addmodel.pid,
      };
      this.add_button2 = true;
      this.$axiosgher
        .post("iotMdc/v1/MachineType/Update",
          data
        )
        .then((response) => {
          this.$Message.success("操作成功");
          this.modal2 = false;

          // 设备类型结构树
          this.equipment_type_structure_tree_data();

          // 设备位置树结构
          this.device_location_tree_data();

        })
        .finally(() => {
          this.add_button2 = false;
        });
    },



    // 处理添加节点事件
    handleAddNode(node) {
      this.modal2 = true;
      this.modal_title2 = '位置添加';

      this.addmodel = {
        locationCode: '',
        locationName: '',
        pid: 0
      }

      this.addmodel.pid = node.id;

    },
    // 处理编辑节点事件
    handleEditNode(node) {

      this.modal2 = true;
      this.modal_title2 = '位置修改';
      console.log(node);

      this.addmodel.pid = node.pid;
      this.addmodel.id = node.id;
      this.addmodel.locationCode = node.locationCode;
      this.addmodel.locationName = node.locationName;

    },
    // 处理删除节点事件
    handleDeleteNode(node) {



      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {

          this.addmodel.pid = node.pid;
          this.addmodel.id = node.id;
          this.addmodel.locationCode = node.locationCode;
          this.addmodel.locationName = node.locationName;
          var params = {
            ...this.addmodel
          };

          this.$axiosgher
            .get("iotMdc/v1/MachineLocation/Delete",
              { params }
            )
            .then((response) => {
              this.$Message.success("操作成功");

              // 设备类型结构树
              this.equipment_type_structure_tree_data();

              // 设备位置树结构
              this.device_location_tree_data();

            })
            .finally(() => {
              this.$Modal.remove();
            });



        },
      });
    },
    // 添加位置
    addposition() {
      var data = {
        ...this.addmodel

      };
      this.add_button2 = true;
      this.$axiosgher
        .post("iotMdc/v1/MachineLocation/Add",
          data
        )
        .then((response) => {
          this.$Message.success("操作成功");
          this.modal2 = false;

          // 设备类型结构树
          this.equipment_type_structure_tree_data();

          // 设备位置树结构
          this.device_location_tree_data();

        })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    // 修改位置
    updataposition() {
      var data = {
        ...this.addmodel
      };
      this.add_button2 = true;
      this.$axiosgher
        .post("iotMdc/v1/MachineLocation/Update",
          data
        )
        .then((response) => {
          this.$Message.success("操作成功");
          this.modal2 = false;

          // 设备类型结构树
          this.equipment_type_structure_tree_data();

          // 设备位置树结构
          this.device_location_tree_data();

        })
        .finally(() => {
          this.add_button2 = false;
        });
    },



    // 设备位置树结构
    device_location_tree_data() {
      this.treeloding = true;
      this.treelodingTwo = true;

      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeList").then((response) => {

        this.device_location_tree = response.data;

      })
        .catch((error) => { })
        .finally(() => {
          this.treelodingTwo = false;
        });;


      this.$axiosgher.get("iotMdc/v1/MachineLocation/GetTreeListTwo").then((response) => {

        this.device_location_tree_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {
          this.treeloding = false;

        });;

    },

    // 设备类型结构树
    equipment_type_structure_tree_data() {

      this.$axiosgher.get("iotMdc/v1/MachineType/GetTreeList").then((response) => {

        this.equipment_type_structure_tree = response.data;

      })
        .catch((error) => { })
        .finally(() => {


        });;


      this.$axiosgher.get("iotMdc/v1/MachineType/GetTreeListTwo").then((response) => {

        this.drop_down_selection_of_device_type = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },

    // 控制型号
    controller_model_dropdown_data() {
      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }
      ]
      this.$axiosgher.post("iotMdc/v1/MachineControlSystem/GetList", data).then((response) => {


        this.controller_dropdown_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },

    clickStation() {
      this.button_type = 2; this.seachInput.MachineTypeId = 0;
    },

    // 设备等级
    device_level_dropdown_data() {
      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }
      ]
      this.$axiosgher.post("iotMdc/v1/MachineClass/GetList", data).then((response) => {

        this.equipment_level_dropdown_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },


    // 制造商下拉框
    manufacturer_dropdown_data() {
      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        },
        {
          name: "supplierName",
          type: "FuzzyValue",
          value: "",
          orderBy: true,
          desc: true
        },
      ]
      this.$axiosgher.post("iotMdc/v1/Supplier/GetList", data).then((response) => {

        this.manufacturer_dropdown_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },

    //设备工序下拉框
    standard_process_menu_data() {
      var data = [
        {
          name: "del",
          type: "Value",
          value: "0",
          orderBy: true,
          desc: true
        }
      ]
      this.$axiosgher.post("iotMdc/v1/ProcessStd/GetList", data).then((response) => {

        this.standard_process_menu = response.data;

      })
        .catch((error) => { })
        .finally(() => {

        });;

    },
    changge(value) {
      this.departmentSearch = value;
      this.departmentTree();
    },

    // 处理节点展开/收起事件
    handleToggleExpand(node) {
      console.log('节点展开/收起:', node);
    },


    // 设备位置选中事件
    handleSelectNode(node) {
      console.log('选中位置:', node);
      this.seachInput.MachineLocationId = node.id;
      this.search();

    },

    // 设备类型选中事件
    TypehandleSelectNode(node) {
      console.log('选中类型:', node);
      this.seachInput.MachineTypeId = node.id;
      this.search();
    },

    modifyepartment() {
      var data = {
        ...this.addpartment
      };
      this.add_button2 = true;
      this.$axios
        .post("api/User/ModifyDepartment",
          data
        )
        .then((response) => {
          if (response.data.ret === 1) {
            if (response.data.data) {
              this.add_button2 = false;
              this.modal2 = false;
              this.$Message.success("修改成功！");
              this.addpartment = {
                name: '',
                parentid: -1,
                is_first: 0,
                code: '',
                remok: ''
              };
              this.departmentTree();
            }
          }
        })
        .finally(() => {
          this.add_button2 = false;
        });
    },
    departmentTree() {

    },
    // 删除按钮点击事件
    Delete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {


          var params = {
            id: this.tableRow.id
          }


          this.$axiosgher.get("iotMdc/v1/Machine/Delete", { params }).then((response) => {


            this.search();
            this.$Message.success("删除成功！");

          })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });;



        },
      });
    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
      this.DateRg = value;
    },
    search() {
      var data = {
        pageIndex: this.page,
        pageSize: this.pagesize,
        Conditions: [],  //查询条件

      }

      //设备编号查询条件
      data.Conditions.push(this.$params("machineSn", "FuzzyValue", this.seachInput.deviceNumber));

      // 设备名称
      data.Conditions.push(this.$params("machineName", "FuzzyValue", this.seachInput.deviceName));

      // 创建日期
      data.Conditions.push(this.$params("createdDate", "DateRange", this.DateRg));

      if (this.seachInput.MachineTypeId != 0) {
        // 设备类型
        data.Conditions.push(this.$params("MachineTypeId", "Value", this.seachInput.MachineTypeId));
      }

      if (this.seachInput.MachineLocationId != 0) {
        // 设备位置
        data.Conditions.push(this.$params("MachineLocationId", "Value", this.seachInput.MachineLocationId));
      }

      //通道号
      if (this.seachInput.channel != null)
        data.Conditions.push(this.$params("Channel", "Value", this.seachInput.channel));



      this.tableloading = true;
      this.$axiosgher.post("iotMdc/v1/Machine/GetPageList", data).then((response) => {
        this.tableData = response.data.currentPageData;
        this.total = response.data.totalCount;


      })
        .catch((error) => { })
        .finally(() => {

          this.tableloading = false;
        });;

    },
    // 添加按钮点击事件
    Add() {
      this.deviceModal = true;
      this.deviceModalTitle = '添加设备';

    },
    // 弹窗添加按钮点击事件
    deviceModalAdd() {

      var data = {
        ...this.deviceFormData

      };

      if (data.machineTypeId.length > 0) {
        data.machineTypeId = Number(data.machineTypeId[data.machineTypeId.length - 1]);
      }
      else {
        data.machineTypeId = 0;
      }


      if (data.machineLocationId.length > 0) {
        data.machineLocationId = Number(data.machineLocationId[data.machineLocationId.length - 1]);
      }
      else {
        data.machineLocationId = 0;
      }

      console.log(JSON.stringify(data), "请求参数");
      // return;

      this.deviceAddButton = true;
      this.$axiosgher.post("iotMdc/v1/Machine/Add", data).then((response) => {

        this.$Message.success("操作成功！");
        console.log(response);
        this.search();

        this.deviceModal = false;


      })
        .catch((error) => { })
        .finally(() => {
          this.deviceAddButton = false;

        });;
    },
    // 修改按钮点击事件
    Edite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.deviceModal = true;
      this.deviceModalTitle = '修改设备';
      console.log(JSON.stringify(this.tableRow));
      this.deviceFormData.machineSn = this.tableRow.machineSn || '';
      this.deviceFormData.id = this.tableRow.id;
      this.deviceFormData.machineName = this.tableRow.machineName || '';
      this.deviceFormData.userId = this.tableRow.userId !== undefined ? this.tableRow.userId : 1;
      this.deviceFormData.machineControllerId = this.tableRow.machineControlSystemId || 0;
      this.deviceFormData.machineClassId = this.tableRow.machineClassId || 0;
      this.deviceFormData.machineModel = this.tableRow.machineModel || '';
      this.deviceFormData.machineManufacturerId = this.tableRow.machineManufacturerId || 0;
      this.deviceFormData.machineDistributorId = this.tableRow.machineDistributorId || 0;
      this.deviceFormData.manufacturingSn = this.tableRow.manufacturingSn || '';
      this.deviceFormData.manufacturingDate = this.tableRow.manufacturingDate || '';
      this.deviceFormData.assetEntryDate = this.tableRow.assetEntryDate || '';
      this.deviceFormData.machineLocationId = this.tableRow.machine_location_pid;
      this.deviceFormData.machineTypeId = this.tableRow.machine_machine_pid;
      this.deviceFormData.assetEntryDate = this.tableRow.assetEntryDate;
      this.deviceFormData.manufacturingDate = this.tableRow.manufacturingDate;
      this.deviceFormData.daqMid = this.tableRow.daqMid;
      this.deviceFormData.mdc = this.tableRow.mdc;
      this.deviceFormData.process_stdId = this.tableRow.process_stdId;

    },
    // 弹窗保存按钮点击事件
    deviceModalSave() {

      var data = {
        ...this.deviceFormData

      };

      if (data.machineTypeId.length > 0) {
        data.machineTypeId = Number(data.machineTypeId[data.machineTypeId.length - 1]);
      }
      else {
        data.machineTypeId = 0;
      }

      if (data.machineLocationId.length > 0) {
        data.machineLocationId = Number(data.machineLocationId[data.machineLocationId.length - 1]);
      }
      else {
        data.machineLocationId = 0;
      }

      console.log(JSON.stringify(data), "请求参数");
      // return;

      this.deviceAddButton = true;
      this.$axiosgher.post("iotMdc/v1/Machine/Update", data).then((response) => {

        this.$Message.success("操作成功！");

        this.search();
        this.deviceModal = false;


      })
        .catch((error) => { })
        .finally(() => {
          this.deviceAddButton = false;

        });;
    },
    // 列表点击事件
    handleRowChange(row) {
      this.tableRow = row;
    },
    // 选择页数的点击事件
    changePage(value) {
      this.page = value;
      this.search();
    },
    // 选择最多显示数量的事件
    handlePageSize(value) {
      this.pagesize = value;
      this.search();
    },
    downloadTemplate() {
      // 下载模板逻辑待补充
    },
    importData() {
      // 导入数据逻辑待补充
    },
    exportData() {
      // 导出数据逻辑待补充
    },

  },

};
</script>

<style lang="less" scoped>
.Button-Line {
  margin-top: 20px;
}

.filter-button {
  margin-top: 20px;
}

.Button-Line {
  margin-top: 20px;
}

.theirs .page .header .Seach-Line {
  margin-bottom: 0px;
  padding-top: 0px !important;
}

.page_fy {
  margin-top: 20px;
  margin-bottom: 50px !important;
}

.page {
  overflow: hidden;
  height: 95%;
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
    background-size: 100% 100%;
  }

  .modal-body-left {
    float: left;
    width: 25%;
    height: 100%;
  }

  .modal-body-right {
    float: left;
    width: 75%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;

      label {
        width: 200px;
      }
    }
  }

  .modal-filter {
    height: 50px;
    width: 300px;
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
  }
}

.modal-body .modal-body-right {
  float: left;
  width: 100%;
  height: 100%;
}

.page-left {
  width: 20%;
  height: 110%;
  background-color: #ffffff;
  float: left;
  border-radius: 15px;
  padding: 10px;
}

.page-left .page-left-top {
  width: 100%;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.page-left .page-left-top Button {
  height: 100%;
  width: 50%;
}

.page-left .page-data-bodys {
  width: 100%;
  height: 80%;
  // min-height: 80%;
  // height: 100%;
  position: relative;
  overflow-y: auto;
}

.page-right {
  margin-left: 1%;
  width: 79%;
  height: 100%;
  float: left;
}
</style>