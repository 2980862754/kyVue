<template>
  <div class="page">

    <div class="page-left">


      <div class="page-left-top">

        <Select v-model="departmentSearch" clearable filterable @on-change="changge" placeholder="搜索部门">
          <Option v-for="(item, index) in department_list" :value="item.id" :label="item.name" :key="index">
          </Option>
        </Select>
      </div>

      <div class="page-data-bodys">
        <Spin size="large" fix :show="treeloding"></Spin>
        <TreeComponent :loading="true" :data="data" style="width: 100%;flex: 1;overflow-y: auto;"
          @toggle-expand="handleToggleExpand" @add-node="handleAddNode" @edit-node="handleEditNode"
          @delete-node="handleDeleteNode" @select-node="handleSelectNode"></TreeComponent>
      </div>
    </div>


    <div class="page-right body">
      <!-- <Tabs value="name1" @on-click="handleTabClick" style="width: 100%;height: 100%;">
        <TabPane label="职员" name="name1" style="padding-left: 20px;padding-right: 20px; position: relative;">
          <Table size="small" :loading="tableloading" @on-current-change="handleRowChange" :data="tableData"
            :columns="tableColumns" class="tableClass"></Table>
        </TabPane>
        <TabPane label="负责人" name="name2"
          style="padding-left: 20px;padding-right: 20px; position: relative; width: 100%; height: 100%;">
          <Table size="small" :loading="tableloading" @on-current-change="handleRowChange" :data="tableData"
            :columns="tableColumns" class="tableClass"></Table>
        </TabPane>

        <TabPane label="下级部门" name="name3"
          style="padding-left: 20px;padding-right: 20px; position: relative; width: 100%; height: 100%;">
          <Table size="small" :loading="tableloading" @on-current-change="handleRowChange" :data="tableData"
            :columns="tableColumns" class="tableClass"></Table>
        </TabPane>
      </Tabs> -->

    </div>




    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="700">
      <div class="modal-body">
        <div class="modal-body-left">


          <div class="upload" @click="unloadimg">
            <img class="Unloadimg-Input" :src="backgroundImageUrl" />
          </div>

          <Button type="primary" @click="backgroundImageUrl = 'img/shangchuan.png'"
            style="margin-top: 12px">删除照片</Button>
        </div>

        <div class="modal-body-right">
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>用户名称：</label>
              <Input size="small" v-model="formData.name"></Input>
            </div>

            <div class="modal-filter">
              <label style="width: 80px"> <i>*</i>性别:</label>
              <RadioGroup style="width: 150px" v-model="formData.sex">
                <Radio class="Radio-Class" label="1">男</Radio>
                <Radio class="Radio-Class" label="2">女</Radio>
              </RadioGroup>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>用户名：</label>
              <Input size="small" v-model="formData.account"></Input>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>密码：</label>
              <Input size="small" v-model="formData.password" type="password" password placeholder=""></Input>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">邮箱：</label>
              <Input size="small" v-model="formData.mailbox"></Input>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>手机号：</label>
              <Input size="small" v-model="formData.phone"></Input>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>工号：</label>
              <Input size="small" v-model="formData.worknumber"></Input>
            </div>

            <div class="modal-filter">
              <label for=""><i>*</i>部门：</label>
              <Select size="small" v-model="formData.departmentid" clearable filterable @on-change="onchange">
                <Option v-for="(item, index) in department_list" :value="item.id" :label="item.name" :key="index">
                </Option>
              </Select>
            </div>
          </div>
        </div>



      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '添加客户'" :loading="add_button" @click="modal_add">添加</Button>
        <Button type="primary" v-if="modal_title == '修改客户'" :loading="add_button" @click="modal_save">保存</Button>
      </template>
    </Modal>

    <Modal v-model="modal2" :title="modal_title2" :loading="loading" :width="330">
      <div class="modal-body" style="height: 150px;">

        <div class="modal-body-right">


          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门名称：</label>
              <Input size="small" v-model="addpartment.name"></Input>
            </div>



          </div>


          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>部门编码：</label>
              <Input size="small" v-model="addpartment.code" placeholder=""></Input>
            </div>
          </div>

          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for="">部门描述：</label>
              <Input size="small" v-model="addpartment.remok" placeholder=""></Input>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal2 = false">取消</Button>
        <Button type="primary" v-if="modal_title2 == '添加部门'" :loading="add_button2" @click="adddepartment">添加</Button>
        <Button type="primary" v-if="modal_title2 == '修改部门'" :loading="add_button2" @click="modifyepartment">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<script>

import { resolveComponent } from 'vue'
import TreeComponent from '../../components/lmtree.vue';

export default {
  components: {
    TreeComponent
  },
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal2: false,
      modal_title: "",
      modal_title2: "",
      add_button: false, //按钮防抖
      add_button2: false, //按钮防抖
      treeloding: false,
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
          title: "名称",
          key: "userNumber",
          align: "center",
          width: 100,
        },
        {
          title: "操作",
          key: "action",
          align: "center",
          width: 100,
          render: (h, params) => {
            return h(
              "span",
              {
                style: {
                  color: "rgb(235, 60, 20)",
                  cursor: "pointer"
                },
                on: {
                  click: () => {
                    this.handleDelete(params.row);
                  }
                }
              },
              "删除"
            );
          }
        }
      ],
      page: 1,
      pagesize: 5,
      total: 0,
      tableData: [
        { userNumber: "张三" },
        { userNumber: "李四" },
        { userNumber: "王五" },
        { userNumber: "赵六" },
        { userNumber: "孙七" }
      ],
      tablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行

      formData: {
        password: "",
        account: "",
        name: "",
        sex: "1",
        phone: "", //手机号
        mailbox: "", //邮箱
        departmentid: 0,
        worknumber: ''
      },

      data: [],
      addpartment: {
        name: '',
        parentid: -1,
        is_first: 0,
        code: '',
        remok: '',
        id: 0,
        worknumber: '',


      }, seachInput: {
        username: "", //用户名
        account: "", //用户名
        phone: "", //手机号
        mailbox: "", //邮箱
      },
      selectnode: {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      },//当前选中的节点
      department_list: [], //部门数据
      departmentSearch: 0, //部门搜索
    };
  },

  mounted() { },
  created() {

    this.departmentTree();
    this.GetDepartmentlist();
  },

  methods: {

    changge(value) {
      console.log(value);

      this.departmentSearch = value;
      console.log(this.departmentSearch);

      this.departmentTree();

    },
    GetDepartmentlist() {



      this.$axios
        .get("api/User/GetDepartmentlist", {})
        .then((response) => {
          if (response.data.ret === 1) {


            this.department_list = response.data.data;

          }
        })
        .catch((error) => { })
        .finally(() => {
        });
    },
    onchange() {

    },
    // 处理节点展开/收起事件
    handleToggleExpand(node) {
      console.log('节点展开/收起:', node);
    },
    // 处理添加节点事件
    handleAddNode(node) {

      this.modal2 = true;

      this.modal_title2 = '添加部门';
      this.addpartment = {
        name: '',
        parentid: -1,
        is_first: 0,
        code: '',
        remok: '',
        id: 0


      }
      this.addpartment.parentid = node.id;


    },
    // 处理编辑节点事件
    handleEditNode(node) {

      console.log(node);


      this.addpartment.id = node.id;
      this.addpartment.code = node.code;
      this.addpartment.remok = node.remok;
      this.addpartment.name = node.name;
      this.modal2 = true;

      this.modal_title2 = '修改部门';
    },
    // 处理删除节点事件
    handleDeleteNode(node) {
      console.log('删除', node);

      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条部门数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = {
            id: node.id,
          };

          this.$axios
            .post("api/User/DeleteDepartment", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.departmentTree();

              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },
      });
    },
    // 处理选中节点事件
    handleSelectNode(node) {
      console.log('选中节点:', node);
      this.selectnode = node;
    },

    adddepartment() {


      var data = {
        ...this.addpartment

      };

      this.add_button2 = true;
      this.$axios
        .post("api/User/AddDepartment",
          data
        )
        .then((response) => {
          if (response.data.ret === 1) {

            if (response.data.data) {
              this.add_button2 = false;
              this.modal2 = false;
              this.$Message.success("添加成功！");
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
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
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
        .catch((error) => { })
        .finally(() => {
          this.add_button2 = false;
        });
    },

    departmentTree() {

      this.selectnode = {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      };
      this.treeloding = true;
      var params = {
        id: this.departmentSearch
      };

      console.log(params, "参数");


      this.$axios
        .get("api/User/GetDepartment", { params })
        .then((response) => {
          if (response.data.ret === 1) {
            this.data = response.data.data;

          }
        })
        .catch((error) => { })
        .finally(() => {

          this.treeloding = false;
        });
    },

    renderContent(h, { root, node, data }) {
      return h('span', {
        style: {
          display: 'inline-block',
          width: '100%'
        }
      }, [
        h('span', data.title),
        h('span', {
          style: {
            display: 'inline-block',
            float: 'right',
            marginRight: '32px'
          }
        }, [
          // 添加修改按钮
          h(resolveComponent('Button'), {
            ...this.buttonProps,
            icon: 'ios-create-outline',
            style: {
              marginRight: '8px'
            },
            onClick: () => { this.modify(data) }
          }),
          h(resolveComponent('Button'), {
            ...this.buttonProps,
            icon: 'ios-add',
            style: {
              marginRight: '8px'
            },
            onClick: () => { this.append(data) }
          }),
          h(resolveComponent('Button'), {
            ...this.buttonProps,
            icon: 'ios-remove',
            onClick: () => { this.remove(root, node, data) }
          })
        ])
      ]);
    },
    append(data) {
      console.log('增加节点', data);

    },
    remove(root, node, data) {
      console.log('删除节点:', data);
      ;
    },
    // 添加修改方法
    modify(data) {
      // 这里可以实现具体的修改逻辑，例如弹出修改框等
      console.log('修改节点:', data);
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
            userid: this.tableRow.userId,
          };

          this.$axios
            .post("api/User/Delete", data)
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
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;

      var data = {
        is_client: 1,
        ...this.formData,
        path:
          this.backgroundImageUrl == "img/shangchuan.png"
            ? ""
            : this.backgroundImageUrl.replace(this.$axios.defaults.baseURL, ""),
      };

      this.$axios
        .post("api/User/AddUser", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              password: "",
              account: "",
              name: "",
              sex: "1",
              phone: "", //手机号
              mailbox: "", //邮箱
              departmentid: 0,
              worknumber: ''
            };

            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },

    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;

      var data = {
        ...this.formData,
        path:
          this.backgroundImageUrl == "img/shangchuan.png"
            ? ""
            : this.backgroundImageUrl.replace(this.$axios.defaults.baseURL, ""),
        userid: this.tableRow.userId,
      };

      this.$axios
        .post("api/User/Edit", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.search();
            this.formData = {
              password: "",
              account: "",
              name: "",
              sex: "1",
              phone: "", //手机号
              mailbox: "", //邮箱
              departmentid: 0,
              worknumber: ''
            };

            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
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
.page .header .Seach-Line {
  margin-bottom: 0px;
  padding-top: 0px !important;
}


.page_fy {
  margin-bottom: 50px !important;
}



.page {
  // float: left;
  overflow: hidden;
  // overflow: auto;
  height: 95%;
  /* 清除浮动 */

}

.hd {
  height: 120px;
  // margin-bottom: 30px;

}

.line2 {
  height: 60px !important;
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
    width: 75%;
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

.left-page {
  display: block;
  width: 30%;
  height: 100%;
  margin-right: 20px;

}

.page-right {
  margin-left: 1%;
  width: 75%;
  // border: 1px solid #e8eaec;
  height: 100%;
  // background-color: #ffffff;
  float: left;
  // min-width: 50%;

  .page-right-body {
    width: 100%;
    height: 90%;
    padding: 20px;
    padding-top: 13px;
    padding-bottom: 0px;
    overflow: auto;
    position: relative;

    .page-right-body-center {
      width: 245px;
      height: 300px;
      position: absolute;
      top: 42%;
      left: 44%;
      transform: translate(-40%, -50%);
      // background-color: red;

      img {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      label {
        position: absolute;
        top: 77%;
        left: 54%;
        transform: translate(-50%, -50%);
        color: rgb(140, 140, 140);
        font-size: 16px;
        width: 100%;
        text-align: center;
      }

      Button {
        position: absolute;
        top: 90%;
        left: 54%;
        transform: translate(-50%, -50%);
        width: 60px;
        height: 40px;
        border: 1px solid #57a3f3;
        color: #57a3f3;
      }
    }

    .page-right-body-center:hover {
      // cursor: pointer;
    }

    // background-color: red;
    .page-right-body-item {
      float: left;
      width: 50%;
      height: 10%;
      // background-color: red;
      // margin-right: 3%;
      display: flex;
      justify-content: center;
      /* 水平居中 */
      align-items: center;

      .page-right-body-items {
        width: 96%;
        height: 80%;
        background-color: #f2f4f6;
        // color: ;
        text-align: center;
        border-radius: 5px;

        display: flex;
        /* 使用 flex 布局 */
        justify-content: center;
        /* 水平居中 */
        align-items: center;
        /* 垂直居中 */
        // background-color: blue;
      }

      .page-right-body-items:hover {
        background-color: #515a6e;
        color: #ffffff;
        cursor: pointer;
      }
    }
  }
}


.page-left {
  width: 23%;
  height: 100%;
  background-color: #ffffff;
  // border: 1px solid #e8eaec;
  float: left;
  // min-width: 50%;
  border-radius: 15px;
  padding: 10px;

  .page-left-top {
    width: 100%;
    height: 50px;
    // margin-bottom: 15px;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中 */
    // background-color: #ccc;
  }

  .page-data-bodys {
    width: 100%;
    height: 88%;
    position: relative;
    overflow: auto;

  }

  .page-left-body {
    width: 100%;
    height: 90%;

    position: relative;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;

    /* 垂直居中 */
    .page-left-body-left {
      width: 600px;
      margin-right: 10px;

      img {
        float: right;
      }
    }

    .page-left-body-center {
      width: 516.3px;
      // background-color: red;
      height: 258px;

      .page-left-body-center-item {
        width: 100%;
        height: 50px;
        // background-color: blue;

        .label1 {
          line-height: 50px;
          font-size: 24px;
          font-weight: 400;
          color: #262626;
        }

        .label2 {
          line-height: 50px;

          color: #515a6e;
          font-size: 20px;
          margin-top: 24px;
        }

        .label3 {
          line-height: 24px;

          color: #bfbfbf;
          font-size: 16px;
        }

        .label4 {
          line-height: 24px;

          color: #262626;
          font-size: 20px;
        }

        .label5 {
          color: #bfbfbf;
          font-size: 14px;
          margin-left: 6px;
        }
      }
    }
  }
}

.demo-tree-render .ivu-tree-title {
  width: 100%;
}

.ivu-tree-title {
  font-size: 12px !important;

  button {
    height: 25px !important;
  }
}

// :deep(.ivu-tabs-nav .ivu-tabs-tab:hover) {
//     color: var(--modal-header-bg-color);

// }</style>