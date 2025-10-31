<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">员工姓名：</label>
          <Input size="small" clearable v-model="seachInput.employeeName"></Input>
        </div>
        <div class="filter">
          <label for="">联系方式：</label>
          <Input size="small" clearable v-model="seachInput.contact"></Input>
        </div>
        <div class="filter">
          <label for="">电子邮箱：</label>
          <Input size="small" clearable v-model="seachInput.email"></Input>
        </div>
      </div>

      <div class="Button-Line">
        <div class="filter-button">
          <Button type="primary" icon="ios-search" @click="search()">查询</Button>
          <Button type="success" icon="md-add-circle" @click="Add()">添加</Button>
          <Button type="warning" icon="md-create" @click="Edite()">修改</Button>
          <Button type="error" icon="md-close-circle" @click="Delete()">删除</Button>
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

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="600">
      <div class="modal-body content" style="height: 200px; ">
        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>员工姓名：</label>
              <Input size="small" clearable v-model="formData.employeeName"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>员工编号：</label>
              <Input size="small" clearable v-model="formData.employeeId"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>所属部门：</label>
              <Input size="small" clearable v-model="formData.department"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>权限组：</label>
              <Input size="small" clearable v-model="formData.permissionGroup"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>联系方式：</label>
              <Input size="small" clearable v-model="formData.contact"></Input>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>电子邮箱：</label>
              <Input size="small" clearable v-model="formData.email"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>职称等级：</label>
              <Input size="small" clearable v-model="formData.titleLevel"></Input>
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
          title: "所属部门",
          key: "department",
          align: "center",
        },
        {
          title: "权限组",
          key: "permissionGroup",
          align: "center",
        },
        {
          title: "联系方式",
          key: "contact",
          align: "center",
        },
        {
          title: "电子邮箱",
          key: "email",
          align: "center",
        },
        {
          title: "员工编号",
          key: "employeeId",
          align: "center",
        },
        {
          title: "员工姓名",
          key: "employeeName",
          align: "center",
        },
        {
          title: "职称等级",
          key: "titleLevel",
          align: "center",
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          width: 180,
        },
        {
          title: "更新时间",
          key: "updateTime",
          align: "center",
          width: 180,
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [
        {
          department: "技术部",
          permissionGroup: "开发组",
          contact: "13800138000",
          email: "tech1@example.com",
          employeeId: "T001",
          employeeName: "张三",
          titleLevel: "高级工程师",
          createTime: "2024-01-01 10:00:00",
          updateTime: "2024-01-02 11:00:00"
        },
        {
          department: "市场部",
          permissionGroup: "营销组",
          contact: "13900139000",
          email: "market1@example.com",
          employeeId: "M001",
          employeeName: "李四",
          titleLevel: "市场专员",
          createTime: "2024-02-01 14:00:00",
          updateTime: "2024-02-02 15:00:00"
        },
        {
          department: "财务部",
          permissionGroup: "财务组",
          contact: "13700137000",
          email: "finance1@example.com",
          employeeId: "F001",
          employeeName: "王五",
          titleLevel: "财务助理",
          createTime: "2024-03-01 09:00:00",
          updateTime: "2024-03-02 10:00:00"
        }
      ],
      tablecheckRow: [],
      tableheight: 450,
      tableRow: [],
      formData: {
        employeeName: "",
        employeeId: "",
        department: "",
        permissionGroup: "",
        contact: "",
        email: "",
        titleLevel: "",
        id: 0,
      },
      seachInput: {
        employeeName: "",
        contact: "",
        email: "",
      },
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
          (this.seachInput.employeeName === '' || item.employeeName.includes(this.seachInput.employeeName)) &&
          (this.seachInput.contact === '' || item.contact.includes(this.seachInput.contact)) &&
          (this.seachInput.email === '' || item.email.includes(this.seachInput.email))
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
        employeeName: "",
        employeeId: "",
        department: "",
        permissionGroup: "",
        contact: "",
        email: "",
        titleLevel: "",
        id: 0,
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;
      // 这里模拟添加到数据中
      this.tableData.push({
        ...this.formData,
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      });
      this.$Message.success("添加成功！");
      this.modal = false;
      this.search();
      this.formData = {
        employeeName: "",
        employeeId: "",
        department: "",
        permissionGroup: "",
        contact: "",
        email: "",
        titleLevel: "",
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
        employeeName: "",
        employeeId: "",
        department: "",
        permissionGroup: "",
        contact: "",
        email: "",
        titleLevel: "",
        id: 0,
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
    width: 100%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;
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
</style>    