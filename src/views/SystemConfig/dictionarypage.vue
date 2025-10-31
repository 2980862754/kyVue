<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">分类：</label>
          <Input size="small" clearable v-model="seachInput.classify"></Input>
        </div>
        <div class="filter">
          <label for="">键：</label>
          <Input size="small" clearable v-model="seachInput.key"></Input>
        </div>
        <div class="filter">
          <label for="">值：</label>
          <Input size="small" clearable v-model="seachInput.value"></Input>
        </div>

        <!-- <div class="filter">
          <label for="">值2：</label>
          <Input size="small" clearable v-model="seachInput.value2"></Input>
        </div> -->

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

        </div>
      </div>
    </div>

    <div class="body">
      <!-- :height="tableHeight" -->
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
      <div class="modal-body content" style="height: 100px; ">

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>分类名称：</label>
              <Input size="small" clearable v-model="formData.classify"></Input>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>键：</label>
              <Input size="small" clearable v-model="formData.key"></Input>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>值1：</label>
              <Input size="small" clearable v-model="formData.value"></Input>
            </div>

            <div class="modal-filter">
              <label for="">值2：</label>
              <Input size="small" clearable v-model="formData.value2" placeholder=""></Input>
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
      add_button: false, //按钮防抖
      tableloading: false,
      start_time: '',
      end_time: '',
      tableColumns: [
        // {
        //   type: "selection",
        //   width: 80,
        //   align: "center",
        // },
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
          title: "分类名",
          key: "classify",
          align: "center",
          Width: 100,
        },
        {
          title: "键",
          key: "key",
          align: "center",
          Width: 100,
        },
        {
          title: "值1",
          key: "value",
          align: "center",
          Width: 100,
        },
        {
          title: "值2",
          key: "value2",
          align: "center",
          Width: 100,
        },
        {
          title: "创建人",
          key: "createName",
          align: "center",
          Width: 100,
        },
        // {
        //   title: "性别",
        //   align: "center",
        //   width: 100,
        //   render: (h, params) => {
        //     let des = params.row.sex == 1 ? "男" : "女";
        //     return h("span", des);
        //   },
        // },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          Width: 180,
        },
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行

      formData: {

        classify: "",
        key: "",
        value: "",
        value2: '',
        id: 0,
      },
      seachInput: {
        classify: "",
        key: "",
        value: "",
        value2: "",

      },
    };
  },

  mounted() { },
  created() {
    this.search();
  },

  methods: {
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    //查询
    search() {
      this.tableloading = true;
      var data = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput,
        start_time: this.start_time != '' ? this.start_time + " 00:00:00" : null,
        end_time: this.end_time != '' ? this.end_time + " 23:59:59" : null,
      };
      this.$axios
        .post("api/dictionary/GetList",
          data,
        )
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableData = response.data.data.result;
            this.total = response.data.data.total;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    //添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {

        classify: "",
        key: "",
        value: "",
        value2: '',
        id: 0,
      };
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;

      var data = {
        ...this.formData,
      };

      this.$axios
        .post("api/dictionary/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {

              classify: "",
              key: "",
              value: "",
              value2: '',
              id: 0,
            };

            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    //修改按钮点击事件
    Edite() {
      // alert(JSON.stringify(this.tableRow));
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.classify = this.tableRow.classify;
      this.formData.id = this.tableRow.id;
      this.formData.key = this.tableRow.key;
      this.formData.value = this.tableRow.value;
      this.formData.value2 = this.tableRow.value2;

    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData,

      };

      this.$axios
        .post("api/dictionary/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.tableRow = [];

            this.formData = {

              classify: "",
              key: "",
              value: "",
              value2: '',
              id: 0,
            };
            this.search();

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    //删除按钮点击事件
    Delete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      var data = {
        id: this.tableRow.id,
      };

      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = {
            id: this.tableRow.id,
          };

          this.$axios
            .post("api/dictionary/delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search();
                this.tableRow = [];
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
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
    //选择最多显示数量的事件
    handlePageSize(value) {
      this.pagesize = value;
      if (this.pagesize > 10) {
        this.tableheight = 630;
      } else {
        this.tableheight = 450;
      }
      this.search();
    },

    //上传图片
    unloadimg() {
      const token = this.$getCache("token");
      // 由于比较特殊 就用原生的上传了
      var fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.style.display = "none";
      var _this = this;
      fileInput.addEventListener("change", function () {
        var file = this.files[0];

        // 创建 XMLHttpRequest 对象
        var xhr = new XMLHttpRequest();
        xhr.open("POST", _this.baseurl + "api/file/Upload", true);

        // 设置请求头
        xhr.setRequestHeader("Token", token);

        // 创建 FormData 对象，用于发送文件数据
        var formData = new FormData();
        formData.append("file", file);

        // 监听上传进度
        xhr.upload.onprogress = function (event) {
          if (event.lengthComputable) {
            var percentComplete = (event.loaded / event.total) * 100;
            console.log("上传进度：" + percentComplete.toFixed(2) + "%");
          }
        };

        // 监听请求完成
        xhr.onload = function () {
          var result = JSON.parse(xhr.responseText);
          if (xhr.status === 200) {
            _this.$Message.success("上传成功!");
            if (result.ret == 1) {
              _this.backgroundImageUrl =
                _this.$axios.defaults.baseURL + result.data;
            }
          } else {
            _this.$Message.error(result.messagex);
          }
        };

        // 监听请求错误
        xhr.onerror = function () {
          _this.$Message.error("请求出错！");
        };

        // 发送请求
        xhr.send(formData);
      });

      // 触发文件选择
      fileInput.click();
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
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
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
</style>