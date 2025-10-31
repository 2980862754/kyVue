<template>
  <div class="page">
    <div class="page-left">

      <div class="page-left-top">
        <Select v-model="departmentSearch" clearable filterable @on-change="changge" placeholder="搜索部门">
          <Option v-for="(item, index) in department_list" :value="item.id" :label="item.name" :key="index"></Option>
        </Select>
      </div>

      <div class="page-data-bodys">
        <Spin size="large" fix :show="treeloding"></Spin>
        <div class="page-data-bodys-center" v-for="item, index in data" :key="index">
          {{ item.name }}

        </div>

      </div>
    </div>

    <div class="page-right">
      <div class="page-right-top">
        <div style="height: auto; width: 100%; margin-bottom: 20px;">
          <div class="Seach-Line" style="display: flex; align-items: center;">
            <div class="filter">
              <label for="">设备编号：</label>
              <Input size="small" clearable v-model="seachInput.equipmentCode"></Input>

            </div>
            <div class="seach_button">
              <Button type="primary" icon="ios-search" @click="search()">查询</Button>
              <Button type="success" icon="md-add-circle" @click="Add()">新增</Button>
              <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
              <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
              <Button type="primary" icon="ios-cloud-download" @click="downloadTemplate()">下载模板</Button>
              <Button type="primary" icon="ios-cloud-upload" @click="importData()">导入</Button>
              <Button type="primary" icon="ios-cloud-download" @click="exportData()">导出</Button>
            </div>


          </div>

        </div>

        <div class="body" style="padding-bottom: 0px;">
          <Table height="200" size="small" :loading="tableloading" @on-current-change="handleRowChange"
            @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
            class="tableClass"></Table>

        </div>

        <div  style="width: 100%;margin-top: 20px;">
          <div class="pages" style="float: right;">
            <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
              @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
          </div>
        </div>
      </div>
      <div class="page-right-bottom">
        <div style="height: auto; width: 100%; margin-bottom: 20px;margin-top: 50px;">
          <div class="Seach-Line" style="display: flex; align-items: center;">
            <div class="filter">
              <label for="">设备编号：</label>
              <Input size="small" clearable v-model="seachInput.equipmentCode"></Input>

            </div>
            <div class="seach_button">
              <Button type="primary" icon="ios-search" @click="search()">查询</Button>
              <Button type="success" icon="md-add-circle" @click="Add()">新增</Button>
              <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
              <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
              <Button type="primary" icon="ios-cloud-download" @click="downloadTemplate()">下载模板</Button>
              <Button type="primary" icon="ios-cloud-upload" @click="importData()">导入</Button>
              <Button type="primary" icon="ios-cloud-download" @click="exportData()">导出</Button>
            </div>


          </div>

        </div>

        <div class="body" style="padding-bottom: 0px;">
          <Table height="200" size="small" :loading="tableloading" @on-current-change="handleRowChange"
            @on-selection-change="handleSelectRow" highlight-row :data="tableData" :columns="tableColumns"
            class="tableClass"></Table>

        </div>

        <div  style="width: 100%;margin-top: 20px;">
          <div class="pages" style="float: right;">
            <Page :total="total" :current="page" @on-change="changePage" show-elevator show-sizer show-total
              @on-page-size-change="handlePageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
          </div>
        </div>
      </div>
   

    </div>


    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
      <div class="modal-body content" style="height: 150px; ">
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
              <label for=""><i>*</i>工序编号：</label>
              <Input size="small" clearable v-model="formData.processCode"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>工序名称：</label>
              <Input size="small" clearable v-model="formData.processName"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>备注：</label>
              <Input size="small" clearable v-model="formData.remark"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>状态：</label>
              <Select v-model="formData.status" size="small">
                <Option value="启用">启用</Option>
                <Option value="未启用">未启用</Option>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '新增'" :loading="add_button" @click="modal_add">新增</Button>
        <Button type="primary" v-if="modal_title == '修改'" :loading="add_button" @click="modal_save">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
export default {
  data() {
    return {
      modal: false,
      modal_title: "",
      add_button: false, // 按钮防抖
      tableloading: false,
      treeloding: false,
      start_time: '',
      end_time: '',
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
          title: "工序编号",
          key: "processCode",
          align: "center",
        },
        {
          title: "工序名称",
          key: "processName",
          align: "center",
        },
        {
          title: "备注",
          key: "remark",
          align: "center",
        },
        {
          title: "状态",
          key: "status",
          align: "center",
        },
        {
          title: "创建人",
          key: "creator",
          align: "center",
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          width: 180,
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [], // 多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      formData: {
        equipmentCode: "",
        equipmentName: "",
        processCode: "",
        processName: "",
        remark: "",
        status: "启用",
        creator: "模拟创建人",
        createTime: new Date().toLocaleString(),
        id: 0,
      },
      seachInput: {
        equipmentCode: "",
        equipmentName: "",
      },
      DateRg: [],
      data: [
        {
          id: 1,
          name: '大纲料架(A0111111)'
        },
        {
          id: 1,
          name: '大纲料架(A0111111)'
        },
        {
          id: 1,
          name: '大纲料架(A0111111)'
        },
      ]
    };
  },

  mounted() {
    this.generateMockData();
  },
  created() {
    this.search();
  },

  methods: {
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    // 查询
    search() {
      this.tableloading = true;
      // 模拟查询，过滤数据
      let filteredData = this.tableData;
      if (this.seachInput.equipmentCode) {
        filteredData = filteredData.filter(item => item.equipmentCode.includes(this.seachInput.equipmentCode));
      }
      if (this.seachInput.equipmentName) {
        filteredData = filteredData.filter(item => item.equipmentName.includes(this.seachInput.equipmentName));
      }
      if (this.start_time) {
        const startTime = new Date(this.start_time + " 00:00:00");
        filteredData = filteredData.filter(item => new Date(item.createTime) >= startTime);
      }
      if (this.end_time) {
        const endTime = new Date(this.end_time + " 23:59:59");
        filteredData = filteredData.filter(item => new Date(item.createTime) <= endTime);
      }
      const startIndex = (this.page - 1) * this.pagesize;
      const endIndex = startIndex + this.pagesize;
      this.tableData = filteredData.slice(startIndex, endIndex);
      this.total = filteredData.length;
      this.tableloading = false;
    },
    // 新增按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "新增";
      this.formData = {
        equipmentCode: "",
        equipmentName: "",
        processCode: "",
        processName: "",
        remark: "",
        status: "启用",
        creator: "模拟创建人",
        createTime: new Date().toLocaleString(),
        id: 0,
      };
    },
    // 弹窗新增按钮点击事件
    modal_add() {
      this.add_button = true;
      const newItem = {
        ...this.formData,
        id: this.tableData.length + 1,
      };
      this.tableData.push(newItem);
      this.$Message.success("新增成功！");
      this.modal = false;
      this.search();
      this.formData = {
        equipmentCode: "",
        equipmentName: "",
        processCode: "",
        processName: "",
        remark: "",
        status: "启用",
        creator: "模拟创建人",
        createTime: new Date().toLocaleString(),
        id: 0,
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
      this.formData.equipmentCode = this.tableRow.equipmentCode;
      this.formData.id = this.tableRow.id;
      this.formData.equipmentName = this.tableRow.equipmentName;
      this.formData.processCode = this.tableRow.processCode;
      this.formData.processName = this.tableRow.processName;
      this.formData.remark = this.tableRow.remark;
      this.formData.status = this.tableRow.status;
      this.formData.creator = this.tableRow.creator;
      this.formData.createTime = this.tableRow.createTime;
    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;
      const index = this.tableData.findIndex(item => item.id === this.formData.id);
      if (index !== -1) {
        this.tableData[index] = {
          ...this.tableData[index],
          ...this.formData,
        };
        this.$Message.success("修改成功！");
        this.modal = false;
        this.tableRow = [];
        this.formData = {
          equipmentCode: "",
          equipmentName: "",
          processCode: "",
          processName: "",
          remark: "",
          status: "启用",
          creator: "模拟创建人",
          createTime: new Date().toLocaleString(),
          id: 0,
        };
        this.search();
      }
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
          const index = this.tableData.findIndex(item => item.id === this.tableRow.id);
          if (index !== -1) {
            this.tableData.splice(index, 1);
            this.$Message.success("删除成功！");
            this.search();
            this.tableRow = [];
          }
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
    // 生成模拟数据
    generateMockData() {
      const mockData = [];
      for (let i = 1; i <= 10; i++) {
        mockData.push({
          id: i,
          equipmentCode: `EC${i}`,
          equipmentName: `设备${i}`,
          processCode: `PC${i}`,
          processName: `工序${i}`,
          remark: `备注${i}`,
          status: i % 2 === 0 ? '启用' : '未启用',
          creator: `创建人${i}`,
          createTime: new Date().toLocaleString(),
        });
      }
      this.tableData = mockData;
    },
    // 下载模板
    downloadTemplate() {
      // 这里可以添加下载模板的逻辑
      this.$Message.success("下载模板功能待实现");
    },
    // 导入数据
    importData() {
      // 这里可以添加导入数据的逻辑
      this.$Message.success("导入数据功能待实现");
    },
    // 导出数据
    exportData() {
      // 这里可以添加导出数据的逻辑
      this.$Message.success("导出数据功能待实现");
    },
  },

  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    },
  },
};
</script>

<style lang="less" scoped>
.views {

  padding: 0px !important;
}

.page-left {

  flex: 0 0 15%;
}

.page-right {
  flex: 1;
  padding: 0 50px;

}

.content {
  display: flex;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
}

.page {
  display: flex;


  background-color: #fff;
}

.title {
  background-color: #515a6e;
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
    // background-color: red;
    // background: url(/src/img/shangchuan.png)no-repeat;
    background-size: 100% 100%;
  }

  .modal-body-left {
    float: left;
    width: 25%;
    height: 100%;
  }

  .modal-body-right {
    float: left;
    width: 100%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;
      // background-color: red;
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

    // Input {

    //   height: 28px;
    //   width: 120px;
    // }
  }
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
  height: 100%;
  position: relative;

  .page-data-bodys-center {
    width: 100%;
    text-align: center;
    // margin-top: 10px;
    cursor: pointer;
    padding-top: 5px;
    padding-bottom: 5px;
  }

  .page-data-bodys-center:hover {

    color: #fff;
    background-color: var(--modal-header-bg-color);

  }

  //

}

.page-right-top .page-right-bottom {
  width: 100%;
  height: 50%;
}
</style>