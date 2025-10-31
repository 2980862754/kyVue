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

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="330">
      <div class="modal-body content" style="height: 230px; ">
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

            <div class="modal-filter">
              <label for=""><i>*</i>加工时间：</label>
              <Input size="small" clearable v-model="formData.standardProcessingTime"></Input>
            </div>


          </div>
          <div class="modal-body-right-line" >
            <div class="modal-filter">
              <label for=""><i>*</i>工作开始时间：</label>
              <TimePicker size="small" style="width: 100px;" :steps="[1, 1]" format="HH:mm"
                v-model="formData.startTime"></TimePicker>
            </div>
            <div class="modal-filter">
              <label for=""><i>*</i>工作结束时间：</label>
              <TimePicker size="small" style="width: 100px;" :steps="[1, 1]" format="HH:mm" v-model="formData.endTime"></TimePicker>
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
          title: "设备编号",
          key: "equipmentCode",
          align: "center",
        },
        {
          title: "设备名称",
          key: "equipmentName",
          align: "center",
        },
        {
          title: "工作开始时间",
          key: "startTime",
          align: "center",
        },
        {
          title: "工作结束时间",
          key: "endTime",
          align: "center",
        },
        {
          title: "标准加工时间",
          key: "standardProcessingTime",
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
          equipmentCode: "E001",
          equipmentName: "设备一",
          startTime: "08:00",
          endTime: "16:00",
          standardProcessingTime: "240",
          createTime: "2024-05-01 10:00:00",
          updateTime: "2024-05-02 11:00:00"
        },
        {
          equipmentCode: "E002",
          equipmentName: "设备二",
          startTime: "09:00",
          endTime: "17:00",
          standardProcessingTime: "240",
          createTime: "2024-05-03 14:00:00",
          updateTime: "2024-05-04 15:00:00"
        },
        {
          equipmentCode: "E003",
          equipmentName: "设备三",
          startTime: "10:00",
          endTime: "18:00",
          standardProcessingTime: "240",
          createTime: "2024-05-05 09:00:00",
          updateTime: "2024-05-06 10:00:00"
        }
      ],
      tablecheckRow: [],
      tableheight: 450,
      tableRow: [],
      formData: {
        equipmentCode: "",
        equipmentName: "",
        startTime: "",
        endTime: "",
        standardProcessingTime: "",
        id: 0,
      },
      seachInput: {
        equipmentCode: "",
        equipmentName: "",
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
          (this.seachInput.equipmentCode === '' || item.equipmentCode.includes(this.seachInput.equipmentCode)) &&
          (this.seachInput.equipmentName === '' || item.equipmentName.includes(this.seachInput.equipmentName))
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
        equipmentCode: "",
        equipmentName: "",
        startTime: "",
        endTime: "",
        standardProcessingTime: "",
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
        equipmentCode: "",
        equipmentName: "",
        startTime: "",
        endTime: "",
        standardProcessingTime: "",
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
        equipmentCode: "",
        equipmentName: "",
        startTime: "",
        endTime: "",
        standardProcessingTime: "",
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