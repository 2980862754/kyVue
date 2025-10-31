<template>
  <div class="page">
    <!-- 上半部分 -->
    <div class="section top-section">
      <div class="section-header">
        <div class="search-line">
          <div class="filter">
            <label for="">货柜名称：</label>
            <Input size="small" clearable v-model="seachInput.name"></Input>
          </div>
          <div class="filter">
            <label for="">货柜编号：</label>
            <Input size="small" clearable v-model="seachInput.code"></Input>
          </div>

          <div class="filter">
            <Button type="primary" icon="ios-search" @click="search('top')">查询</Button>
            <Button style="margin-right: 20px;" type="success" icon="md-add-circle" @click="Add()">添加</Button>
          </div>



        </div>

      </div>

      <div class="section-body">
        <div class="table-container">
          <Table size="small" :loading="tableloading" @on-current-change="handleRowChange"
            @on-selection-change="handleSelectRow" @on-row-click="seelct_tab" highlight-row :data="tableDataTop"
            :columns="tableColumns" class="tableClass"> <template #action="{ row }">
              <Button size="small" style="margin-right: 5px;" type="warning" icon="md-create"
                @click="Edite(row)">修改</Button>
              <Button size="small" type="error" icon="md-close-circle" @click="Delete(row)">删除</Button>

            </template></Table>
        </div>
        <div class="pagination">
          <Page :total="totalTop" :current="pageTop" @on-change="changePageTop" show-elevator show-sizer show-total
            @on-page-size-change="handlePageSizeTop" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <!-- 下半部分 -->
    <div class="section bottom-section" style="margin-bottom: 60px;">
      <div class="section-header">
        <div class="search-line">
          <div class="filter">
            <label for="">货柜名称：</label>
            <Input size="small" clearable v-model="seachInput2.name"></Input>
          </div>
          <div class="filter">
            <label for="">货柜编号：</label>
            <Input size="small" clearable v-model="seachInput2.code"></Input>
          </div>


          <div class="filter">
            <Button type="primary" icon="ios-search" @click="searchTwo()">查询</Button>
            <Button style="margin-right: 20px;" type="success" icon="md-add-circle" @click="AddDetaile()">添加</Button>
          </div>



        </div>
      </div>

      <div class="section-body">
        <div class="table-container">
          <Table size="small" :loading="tableloadingbottom" @on-current-change="handleRowChange"
            @on-selection-change="handleSelectRow" highlight-row :data="tableDataBottom" :columns="tableColumns2"
            class="tableClass">
            <template #action="{ row }">
              <Button size="small" style="margin-right: 5px;" type="warning" icon="md-create"
                @click="Edite_details(row)">修改</Button>
              <Button size="small" type="error" icon="md-close-circle" @click="DeleteTwo(row)">删除</Button>

            </template>
          </Table>
        </div>
        <div class="pagination">
          <Page :total="totalBottom" :current="pageBottom" @on-change="changePageBottom" show-elevator show-sizer
            show-total @on-page-size-change="handlePageSizeBottom" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
        </div>
      </div>
    </div>

    <!-- 模态框部分 -->
    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="350">
      <div class="modal-body content" style="height: 200px; "
        :style="{ height: modal_title === '添加储位' || modal_title === '修改储位' ? '200px' : '' }">

        <div class="modal-body-right">

          <div class="modal-body-right-line" v-if="modal_title == '添加储位' || modal_title == '修改储位'">
            <div class="modal-filter">
              <label for=""><i>*</i>父级名称：</label>
              <Input disabled size="small" clearable v-model="formData.parentname"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>货柜名称：</label>
              <Input size="small" clearable v-model="formData.name"></Input>
            </div>
          </div>
          <div class="modal-body-right-line">
            <div class="modal-filter">
              <label for=""><i>*</i>货柜编号：</label>
              <Input size="small" clearable v-model="formData.code"></Input>
            </div>
          </div>

          <div class="modal-body-right-line"  v-if="modal_title == '添加储位' || modal_title == '修改储位'">
            <div class="modal-filter">
              <label for="">柜门编号：</label>
              <Input size="small" clearable v-model="formData.container_port"></Input>
            </div>
          </div>

          <div class="modal-body-right-line" v-if="modal_title == '添加' || modal_title == '修改'">
            <div class="modal-filter">
              <label for="">硬件id：</label>
              <Input size="small" clearable v-model="formData.cabinetId"></Input>
            </div>
          </div>

          <div class="modal-body-right-line" v-if="modal_title == '添加' || modal_title == '修改'">
            <div class="modal-filter">
              <label for=""><i>*</i>所属客户：</label>
              <Select size="small" v-model="formData.company_id" clearable filterable @on-change="onchange">
                <Option v-for="(item, index) in Customerlist" :value="item.id" :label="item.name" :key="index">
                </Option>
              </Select>
            </div>
          </div>

        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>
        <Button type="primary" v-if="modal_title == '添加'" :loading="add_button" @click="modal_add">添加</Button>
        <Button type="primary" v-if="modal_title == '添加储位'" :loading="add_button" @click="detaile_add">添加储位</Button>
        <Button type="primary" v-if="modal_title == '修改'" :loading="add_button" @click="modifyEvent">保存</Button>
        <Button type="primary" v-if="modal_title == '修改储位'" :loading="add_button"
          @click="modifyEventDetailes">保存</Button>
      </template>
    </Modal>



  </div>
</template>

<script>
import CryptoJS from "crypto-js";
import { Table } from "view-ui-plus";
export default {
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,

      modal_title: "",
      add_button: false, //按钮防抖
      tableloading: false,
      tableloadingbottom: false,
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
              params.index + (this.pageTop - 1) * this.pagesizeTop + 1
            );
          },
          width: 80,
        },
        {
          title: "货柜名称",
          key: "name",
          align: "center",
        },
        {
          title: "货柜编号",
          key: "code",
          align: "center",
          width: 100,
        },
        {
          title: "所属客户",
          key: "company_name",
          align: "center",
          Width: 100,
        },
        {
          title: "创建人",
          key: "createUserName",
          align: "center",
          width: 100,
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          width: 180,
        },
        {
          title: "操作",
          slot: 'action',
          align: "center",
          width: 180,
        },
      ],

      tableColumns2: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h(
              "span",
              params.index + (this.pageTop - 1) * this.pagesizeTop + 1
            );
          },
          width: 80,
        },
        {
          title: "货柜名称",
          key: "name",
          align: "left",
        },
        {
          title: "货柜编号",
          key: "code",
          align: "center",
          width: 100,
        },
        {
          title: "创建人",
          key: "createUserName",
          align: "center",
          width: 100,
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "center",
          width: 180,
        },
        {
          title: "操作",
          slot: 'action',
          align: "center",
          width: 180,
        },
      ],
      // 上半部分数据
      pageTop: 1,
      pagesizeTop: 10,
      totalTop: 0,
      tableDataTop: [],

      // 下半部分数据
      pageBottom: 1,
      pagesizeBottom: 10,
      totalBottom: 0,
      tableDataBottom: [],

      tablecheckRow: [], //多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行

      formData: {
        name: "",
        code: "",
        company_id: 0,
        cabinetId: 0,
        container_port:''

      },
      seachInput: {
        name: "",
        code: "",
      },

      seachInput2: {
        name: "",
        code: "",
      },
      TableRow: null,
      Customerlist: [],
    };
  },

  mounted() { },
  created() {
    this.search('top');
    this.Customer();
  },

  methods: {


    //删除按钮点击事件
    Delete(row) {



      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = {
            id: row.id,
          };

          this.$axios
            .post("api/Storage/delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.search();
                // this.searchTwo();
                this.tableDataTop = [];
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },
      });
    },

    //删除按钮点击事件
    DeleteTwo(row) {



      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {
          var data = {
            id: row.id,
          };

          this.$axios
            .post("api/Storage/delete", data)
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success("删除成功！");
                this.searchTwo();
                this.tableDataBottom = [];
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        },
      });
    },
    AddDetaile() {
      if (this.TableRow === null) {
        this.$Message.error("请选择父级！");
        return;
      }

      this.formData.parentname = this.TableRow.name;
      this.modal = true;
      this.modal_title = "添加储位";

    }, detaile_add() {


      this.add_button = true;

      var data = {
        ...this.formData,
        parentid: this.TableRow.id
      };

      this.$axios
        .post("api/Storage/AddDetails", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.searchTwo();
            this.formData = {
              name: "",
              code: "",
              company_id: 0,

            };

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    seelct_tab(row) {



      this.TableRow = row;

      if (this.TableRow === null) {
        this.$Message.error("请选择父级！");
        return;
      }

      this.searchTwo();

    },

    searchTwo() {

      if (this.TableRow == null) {
        return;
      }



      var data = {
        page: this.pageBottom,
        pagesize: this.pagesizeBottom,
        ...this.seachInput2,
        start_time: this.start_time != '' ? this.start_time + " 00:00:00" : null,
        end_time: this.end_time != '' ? this.end_time + " 23:59:59" : null,
        parentid: this.TableRow.id
      };
      this.tableloadingbottom = true;
      this.$axios
        .post("api/Storage/GetDetailesList", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableDataBottom = response.data.data.result; // 直接使用接口返回的数据

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloadingbottom = false;
        });
    },
    Edite(row) {
      this.modal_title = '修改';
      this.modal = true;
      this.formData.name = row.name;
      this.formData.code = row.code;
      this.formData.id = row.id;
      this.formData.company_id = row.company_id;

      this.formData.cabinetId = row.cabinetId;
    },

    Edite_details(row) {
      this.modal_title = '修改储位';
      this.modal = true;
      this.formData.name = row.name;
      this.formData.code = row.code;
      this.formData.id = row.id;
      this.formData.company_id = row.company_id;
      this.formData.parentname = this.TableRow.name;
      this.formData.container_port = row.container_port;
      
 

      //cabinetId


    },

    modifyEvent() {


      this.add_button = true;

      var data = {

        ...this.formData,
        parentid: 1
      };

      this.$axios
        .post("api/Storage/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.search('top');
            this.formData = {
              name: "",
              code: "",
              company_id: 0,

            };
            this.modal = false;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },

    modifyEventDetailes() {


      this.add_button = true;

      var data = {

        ...this.formData,

      };
      this.$axios
        .post("api/Storage/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.searchTwo();
            this.formData = {
              name: "",
              code: "",
              company_id: 0,
              cabinetId: 0,

            };
            this.modal = false;
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },

    Customer() {
      this.$axios
        .get("api/customer_information/GetCustomer", {})
        .then((response) => {
          if (response.data.ret === 1) {
            this.Customerlist = response.data.data; // 直接使用接口返回的数据

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    modal_add() {
      this.add_button = true;

      var data = {
        ...this.formData,
        parentid: 1
      };

      this.$axios
        .post("api/Storage/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              name: "",
              code: "",
              company_id: 0,
              cabinetId: 0,

            };

            this.tableRow = [];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    //查询
    search(section) {
      this.tableloading = true;
      var data = {
        page: section === 'top' ? this.pageTop : this.pageBottom,
        pagesize: section === 'top' ? this.pagesizeTop : this.pagesizeBottom,
        ...this.seachInput,
        start_time: this.start_time != '' ? this.start_time + " 00:00:00" : null,
        end_time: this.end_time != '' ? this.end_time + " 23:59:59" : null,
      };
      this.$axios
        .post("api/Storage/GetList", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableDataTop = response.data.data.result; // 直接使用接口返回的数据

          }
        })
        .catch((error) => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
    // 上半部分分页事件
    changePageTop(page) {
      this.pageTop = page;
      this.search('top');
    },
    handlePageSizeTop(size) {
      this.pagesizeTop = size;
      this.search('top');
    },
    // 下半部分分页事件
    changePageBottom(page) {
      this.pageBottom = page;
      this.search('bottom');
    },
    handlePageSizeBottom(size) {
      this.pagesizeBottom = size;
      this.search('bottom');
    },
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
    // 其他方法保持不变...
  },
};
</script>

<style lang="less" scoped>
.filter {
  Button {
    margin-right: 20px;
  }

}

.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  /* 确保页面占满整个视口高度 */
}

.section {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid #e8e8e8;
  margin: 10px;
  padding: 15px;
  background-color: #FFFFFF;
  border-radius: 8px;
  margin-bottom: 30px;
}

.section-header {
  margin-bottom: 15px;
}

.search-line {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter {
  display: flex;
  align-items: center;

  label {
    margin-right: 8px;
    font-size: 12px;
  }
}

.section-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  // padding-bottom: 60px;
  /* 添加 padding-bottom，确保分页组件不会被挤到页面底部 */
}

.table-container {
  flex: 1;
  overflow-y: auto;
  /* 启用垂直滚动 */
}

.pagination {
  height: 50px;
  /* 固定分页组件的高度 */
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 10px;
  /* 分页和表格之间的间距 */
  position: sticky;
  /* 让分页组件固定在底部 */
  bottom: 0;
  /* 固定在底部 */
  background-color: #fff;
  /* 背景色，避免被表格内容遮挡 */
  z-index: 1;
  /* 确保分页组件在表格上方 */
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

.modal-body-right {
  float: left;
  width: 100%;
  height: auto;

  .modal-body-right-line {
    height: 50px;
    width: 100%;
    // background-color: red;
  }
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