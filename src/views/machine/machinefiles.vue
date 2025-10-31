<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">设备编号：</label>
          <Input size="small" clearable v-model="seachInput.equipmentCode"></Input>
        </div>
        <div class="filter">
          <label for="">设备名称：</label>
          <Input size="small" clearable v-model="seachInput.equipmentName"></Input>
        </div>
        <div class="filter">
          <label for="">设备型号：</label>
          <Input size="small" clearable v-model="seachInput.equipmentModel"></Input>
        </div>
        <div class="filter">
          <label for="">设备规格：</label>
          <Input size="small" clearable v-model="seachInput.equipmentSpec"></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
          <Button type="info" icon="md-settings" @click="openEquipmentParamModal()">设备参数设置修改</Button>
          <Button type="secondary" icon="md-cloud" @click="openNetworkParamModal()">联网参数设置修改</Button>
        </div>
      </div>
    </div>

    <div class="body">
      <Table size="small" :loading="tableloading" @on-current-change="handleRowChange"
        @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
        class="tableClass"></Table>
      <div class="page_fy">
        <div class="pages">
          <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="800">
      <div class="modal-body content" style="height: 400px; overflow-y: auto;">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备编号：</label>
              <Input size="small" clearable v-model="formData.equipmentCode"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备名称：</label>
              <Input size="small" clearable v-model="formData.equipmentName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备规格：</label>
              <Input size="small" clearable v-model="formData.equipmentSpec"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备型号：</label>
              <Input size="small" clearable v-model="formData.equipmentModel"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>父级设备：</label>
              <Input size="small" clearable v-model="formData.parentEquipment"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备分类：</label>
              <Input size="small" clearable v-model="formData.equipmentCategory"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>类型编码：</label>
              <Input size="small" clearable v-model="formData.typeCode"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>责任部门：</label>
              <Input size="small" clearable v-model="formData.responsibleDepartment"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>使用部门：</label>
              <Input size="small" clearable v-model="formData.useDepartment"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>负责人：</label>
              <Input size="small" clearable v-model="formData.personInCharge"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>安放位置：</label>
              <Input size="small" clearable v-model="formData.location"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备厂商：</label>
              <Input size="small" clearable v-model="formData.equipmentManufacturer"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>出厂编号：</label>
              <Input size="small" clearable v-model="formData.factoryNumber"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>出厂日期：</label>
              <DatePicker size="small" type="date" v-model="formData.factoryDate"></DatePicker>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">备注：</label>
              <Input size="small" clearable v-model="formData.remark"></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">添加</Button>
        <Button type="primary" v-if="modal_title == '修改'" :loading="add_button" @click="modal_save">保存</Button>
      </template>
    </Modal>

    <Modal v-model="equipmentParamModal" title="设备参数设置修改" :loading="loading" :width="800">
      <div class="modal-body content" style="height: 300px; overflow-y: auto;">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备编号：</label>
              <Input size="small" clearable v-model="equipmentParamData.equipmentCode"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备名称：</label>
              <Input size="small" clearable v-model="equipmentParamData.equipmentName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备规格：</label>
              <Input size="small" clearable v-model="equipmentParamData.equipmentSpec"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备型号：</label>
              <Input size="small" clearable v-model="equipmentParamData.equipmentModel"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备厂商：</label>
              <Input size="small" clearable v-model="equipmentParamData.equipmentManufacturer"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>出厂编号：</label>
              <Input size="small" clearable v-model="equipmentParamData.factoryNumber"></Input>
            </div>
          </div>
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
              <label for=""><i>*</i>主轴倍率上线：</label>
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
        <Button type="primary" :loading="add_button" @click="saveEquipmentParam">保存</Button>
        <Button @click="resetEquipmentParam">重置</Button>
      </template>
    </Modal>

    <Modal v-model="networkParamModal" title="联网参数设置修改" :loading="loading" :width="800">
      <div class="modal-body content" style="height: 350px; overflow-y: auto;">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备编号：</label>
              <Input size="small" clearable v-model="networkParamData.equipmentCode"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备名称：</label>
              <Input size="small" clearable v-model="networkParamData.equipmentName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备规格：</label>
              <Input size="small" clearable v-model="networkParamData.equipmentSpec"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>设备型号：</label>
              <Input size="small" clearable v-model="networkParamData.equipmentModel"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>设备厂商：</label>
              <Input size="small" clearable v-model="networkParamData.equipmentManufacturer"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>出厂编号：</label>
              <Input size="small" clearable v-model="networkParamData.factoryNumber"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>ip地址：</label>
              <Input size="small" clearable v-model="networkParamData.ipAddress"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>端口：</label>
              <Input size="small" clearable v-model="networkParamData.port"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>网关：</label>
              <Input size="small" clearable v-model="networkParamData.gateway"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>DNS：</label>
              <Input size="small" clearable v-model="networkParamData.dns"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>掩码：</label>
              <Input size="small" clearable v-model="networkParamData.mask"></Input>
            </div>
            <div class="modal-filter">
              <Checkbox v-model="networkParamData.ftpServer">FTP服务器</Checkbox>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>FTP用户：</label>
              <Input size="small" clearable v-model="networkParamData.ftpUser"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>FTP密码：</label>
              <Input size="small" clearable v-model="networkParamData.ftpPassword" type="password"></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.networkParamModal = false">取消</Button>
        <Button type="primary" :loading="add_button" @click="saveNetworkParam">保存</Button>
        <Button @click="resetNetworkParam">重置</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import CryptoJS from "crypto-js";
export default {
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal_title: "",
      add_button: false,
      tableloading: false,
      equipmentParamModal: false,
      networkParamModal: false,
      tableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h(
              "span",
              params.index + (this.page - 1) * this.pagesize + 1
            );
          },
          width: 80,
        },
        {
          title: "id",
          key: "id",
          align: "center",
          width: 80
        },
        {
          title: "设备编号",
          key: "equipmentCode",
          align: "center",
          width: 120
        },
        {
          title: "设备名称",
          key: "equipmentName",
          align: "center",
          width: 150
        },
        {
          title: "设备规格",
          key: "equipmentSpec",
          align: "center",
          width: 120
        },
        {
          title: "设备型号",
          key: "equipmentModel",
          align: "center",
          width: 120
        },
        {
          title: "父级设备",
          key: "parentEquipment",
          align: "center",
          width: 150
        },
        {
          title: "设备分类",
          key: "equipmentCategory",
          align: "center",
          width: 120
        },
        {
          title: "类型编码",
          key: "typeCode",
          align: "center",
          width: 120
        },
        {
          title: "责任部门",
          key: "responsibleDepartment",
          align: "center",
          width: 150
        },
        {
          title: "使用部门",
          key: "useDepartment",
          align: "center",
          width: 150
        },
        {
          title: "负责人",
          key: "personInCharge",
          align: "center",
          width: 100
        },
        {
          title: "安放位置",
          key: "location",
          align: "center",
          width: 150
        },
        {
          title: "设备厂商",
          key: "equipmentManufacturer",
          align: "center",
          width: 150
        },
        {
          title: "出厂编号",
          key: "factoryNumber",
          align: "center",
          width: 120
        },
        {
          title: "出厂日期",
          key: "factoryDate",
          align: "center",
          width: 120
        },
        {
          title: "备注",
          key: "remark",
          align: "center",
          width: "auto"
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [
        {
          id: 1,
          equipmentCode: "E001",
          equipmentName: "设备一",
          equipmentSpec: "规格一",
          equipmentModel: "型号一",
          parentEquipment: "无",
          equipmentCategory: "类别一",
          typeCode: "T001",
          responsibleDepartment: "部门一",
          useDepartment: "部门二",
          personInCharge: "张三",
          location: "位置一",
          equipmentManufacturer: "厂商一",
          factoryNumber: "F001",
          factoryDate: "2024-01-01",
          remark: "备注一"
        },
        {
          id: 2,
          equipmentCode: "E002",
          equipmentName: "设备二",
          equipmentSpec: "规格二",
          equipmentModel: "型号二",
          parentEquipment: "设备一",
          equipmentCategory: "类别二",
          typeCode: "T002",
          responsibleDepartment: "部门二",
          useDepartment: "部门三",
          personInCharge: "李四",
          location: "位置二",
          equipmentManufacturer: "厂商二",
          factoryNumber: "F002",
          factoryDate: "2024-02-02",
          remark: "备注二"
        }
      ],
      tablecheckRow: [],
      tableheight: 450,
      tableRow: [],
      formData: {
        id: 0,
        equipmentCode: "",
        equipmentName: "",
        equipmentSpec: "",
        equipmentModel: "",
        parentEquipment: "",
        equipmentCategory: "",
        typeCode: "",
        responsibleDepartment: "",
        useDepartment: "",
        personInCharge: "",
        location: "",
        equipmentManufacturer: "",
        factoryNumber: "",
        factoryDate: "",
        remark: ""
      },
      seachInput: {
        equipmentCode: "",
        equipmentName: "",
        equipmentModel: "",
        equipmentSpec: ""
      },
      equipmentParamData: {
        equipmentCode: "",
        equipmentName: "",
        equipmentSpec: "",
        equipmentModel: "",
        equipmentManufacturer: "",
        factoryNumber: "",
        spindleSpeedUpper: "3000",
        spindleSpeedLower: "500",
        spindleRatioUpper: "120%",
        spindleRatioLower: "80%",
        feedRatioUpper: "150%",
        feedRatioLower: "50%"
      },
      networkParamData: {
        equipmentCode: "",
        equipmentName: "",
        equipmentSpec: "",
        equipmentModel: "",
        equipmentManufacturer: "",
        factoryNumber: "",
        ipAddress: "192.168.1.1",
        port: "8080",
        gateway: "192.168.1.254",
        dns: "8.8.8.8",
        mask: "255.255.255.0",
        ftpServer: true,
        ftpUser: "user",
        ftpPassword: "password"
      }
    };
  },

  mounted() { },
  created() {
    this.search();
  },

  methods: {
    // 查询
    search() {
      this.tableloading = true;
      // 这里使用假数据过滤
      let filteredData = this.tableData.filter(item => {
        return (
          (this.seachInput.equipmentCode === '' || item.equipmentCode.includes(this.seachInput.equipmentCode)) &&
          (this.seachInput.equipmentName === '' || item.equipmentName.includes(this.seachInput.equipmentName)) &&
          (this.seachInput.equipmentModel === '' || item.equipmentModel.includes(this.seachInput.equipmentModel)) &&
          (this.seachInput.equipmentSpec === '' || item.equipmentSpec.includes(this.seachInput.equipmentSpec))
        );
      });
      this.tableData = filteredData.slice((this.page - 1) * this.pagesize, this.page * this.pagesize);
      this.total = filteredData.length;
      this.tableloading = false;
    },
    // 添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        id: 0,
        equipmentCode: "",
        equipmentName: "",
        equipmentSpec: "",
        equipmentModel: "",
        parentEquipment: "",
        equipmentCategory: "",
        typeCode: "",
        responsibleDepartment: "",
        useDepartment: "",
        personInCharge: "",
        location: "",
        equipmentManufacturer: "",
        factoryNumber: "",
        factoryDate: "",
        remark: ""
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;
      // 这里模拟添加到数据中
      let newId = Math.max(...this.tableData.map(item => item.id)) + 1;
      this.tableData.push({
        ...this.formData,
        id: newId,
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      });
      this.$Message.success("添加成功！");
      this.modal = false;
      this.search();
      this.formData = {
        id: 0,
        equipmentCode: "",
        equipmentName: "",
        equipmentSpec: "",
        equipmentModel: "",
        parentEquipment: "",
        equipmentCategory: "",
        typeCode: "",
        responsibleDepartment: "",
        useDepartment: "",
        personInCharge: "",
        location: "",
        equipmentManufacturer: "",
        factoryNumber: "",
        factoryDate: "",
        remark: ""
      };
      this.tableRow = [];
      this.add_button = false;
    },
    // 修改按钮点击事件
    Edite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData = { ...this.tableRow };
    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;
      // 这里模拟更新数据
      let index = this.tableData.findIndex(item => item.id === this.formData.id);
      if (index !== -1) {
        this.tableData[index] = { ...this.formData, updateTime: new Date().toLocaleString() };
      }
      this.$Message.success("修改成功！");
      this.modal = false;
      this.tableRow = [];
      this.formData = {
        id: 0,
        equipmentCode: "",
        equipmentName: "",
        equipmentSpec: "",
        equipmentModel: "",
        parentEquipment: "",
        equipmentCategory: "",
        typeCode: "",
        responsibleDepartment: "",
        useDepartment: "",
        personInCharge: "",
        location: "",
        equipmentManufacturer: "",
        factoryNumber: "",
        factoryDate: "",
        remark: ""
      };
      this.search();
      this.add_button = false;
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
          // 这里模拟删除数据
          this.tableData = this.tableData.filter(item => item.id !== this.tableRow.id);
          this.$Message.success("删除成功！");
          this.search();
          this.tableRow = [];
          this.$Modal.remove();
        },
      });
    },
    // 列表 多选框点击事件
    handleSelectRow(row) {
      this.tablecheckRow = row;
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
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.search();
    },
    // 打开设备参数设置弹窗
    openEquipmentParamModal() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.equipmentParamModal = true;
      this.equipmentParamData = {
        equipmentCode: this.tableRow.equipmentCode,
        equipmentName: this.tableRow.equipmentName,
        equipmentSpec: this.tableRow.equipmentSpec,
        equipmentModel: this.tableRow.equipmentModel,
        equipmentManufacturer: this.tableRow.equipmentManufacturer,
        factoryNumber: this.tableRow.factoryNumber,
        spindleSpeedUpper: "3000",
        spindleSpeedLower: "500",
        spindleRatioUpper: "120%",
        spindleRatioLower: "80%",
        feedRatioUpper: "150%",
        feedRatioLower: "50%"
      };
    },
    // 保存设备参数设置
    saveEquipmentParam() {
      this.add_button = true;
      // 这里模拟保存设备参数设置
      this.$Message.success("设备参数设置保存成功！");
      this.equipmentParamModal = false;
      this.add_button = false;
    },
    // 重置设备参数设置
    resetEquipmentParam() {
      this.equipmentParamData = {
        equipmentCode: this.tableRow.equipmentCode,
        equipmentName: this.tableRow.equipmentName,
        equipmentSpec: this.tableRow.equipmentSpec,
        equipmentModel: this.tableRow.equipmentModel,
        equipmentManufacturer: this.tableRow.equipmentManufacturer,
        factoryNumber: this.tableRow.factoryNumber,
        spindleSpeedUpper: "3000",
        spindleSpeedLower: "500",
        spindleRatioUpper: "120%",
        spindleRatioLower: "80%",
        feedRatioUpper: "150%",
        feedRatioLower: "50%"
      };
    },
    // 打开联网参数设置弹窗
    openNetworkParamModal() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.networkParamModal = true;
      this.networkParamData = {
        equipmentCode: this.tableRow.equipmentCode,
        equipmentName: this.tableRow.equipmentName,
        equipmentSpec: this.tableRow.equipmentSpec,
        equipmentModel: this.tableRow.equipmentModel,
        equipmentManufacturer: this.tableRow.equipmentManufacturer,
        factoryNumber: this.tableRow.factoryNumber,
        ipAddress: "192.168.1.1",
        port: "8080",
        gateway: "192.168.1.254",
        dns: "8.8.8.8",
        mask: "255.255.255.0",
        ftpServer: true,
        ftpUser: "user",
        ftpPassword: "password"
      };
    },
    // 保存联网参数设置
    saveNetworkParam() {
      this.add_button = true;
      // 这里模拟保存联网参数设置
      this.$Message.success("联网参数设置保存成功！");
      this.networkParamModal = false;
      this.add_button = false;
    },
    // 重置联网参数设置
    resetNetworkParam() {
      this.networkParamData = {
        equipmentCode: this.tableRow.equipmentCode,
        equipmentName: this.tableRow.equipmentName,
        equipmentSpec: this.tableRow.equipmentSpec,
        equipmentModel: this.tableRow.equipmentModel,
        equipmentManufacturer: this.tableRow.equipmentManufacturer,
        factoryNumber: this.tableRow.factoryNumber,
        ipAddress: "192.168.1.1",
        port: "8080",
        gateway: "192.168.1.254",
        dns: "8.8.8.8",
        mask: "255.255.255.0",
        ftpServer: true,
        ftpUser: "user",
        ftpPassword: "password"
      };
    }
  },

  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    },
  },
};
</script>

<style lang="less" scoped>
.content {
  display: flex;
  justify-content: center;
  align-items: center;
}

.page {}

.title {
  background-color: #515a6e;
}

.modal-body {
  height: auto;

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
    width: 240px;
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

.tableClass {
  margin-top: 20px;
}

.page_fy {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>