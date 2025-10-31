<template>
  <div class="page">
    <div class="page-left">
      <div class="page-data-top">
        <h2>产线结构</h2>
      </div>
      <div class="page-data-bodys">
        <Spin size="large" fix :show="treeloding"></Spin>
        <TreeComponent :loading="true" :data="departmentTreeData" style="width: 100%;height: 100%;"
          @toggle-expand="handleToggleExpand" @add-node="handleAddNode" @edit-node="handleEditNode"
          @delete-node="handleDeleteNode" @select-node="handleSelectNode"></TreeComponent>
      </div>
    </div>
    <div class="page-right">
      <div class="header-hd">
        <div class="Seach-Line">
          <Form :model="formBaseItem">
            <FormItem class="form-item-info">
              <h4 style="display: inline-block;margin-right: 10px;">产线单元：</h4>
              <Select v-model="formBaseItem.lineUnit" clearable style="width:200px">
                <Option v-for="item in cityList" :value="item.value" :key="item.value">{{ item.label }}</Option>
              </Select>
            </FormItem>
            <FormItem class="form-item-info">
              <h4 style="display: inline-block;margin-right: 10px;">二维码信息：</h4>
              <Input v-model="formBaseItem.sn" placeholder="请输入二维码" style="width: 300px" />
            </FormItem>
            <FormItem class="form-item-info">
              <Button type="success" icon="ios-search" @click="CheckData(formBaseItem)">查询</Button>
            </FormItem>
            <FormItem class="form-item-info">
              <Button type="primary" icon="ios-cloud-download" @click="Export(formBaseItem)">导出</Button>
            </FormItem>
          </Form>

        </div>
      </div>
      <div class="body">
        <Table size="small" :loading="tableloading" @on-current-change="handleRowChange" @on-select="selectOne"
          @on-select-all="selectAll" @on-selection-change="handleSelectRow" highlight-row :data="tableData"
          :columns="tableColumns" class="tableClass">
        </Table>
        <Page style="float: right; margin-top: 20px;margin-right: 20px;" :total="total" :current="page"
          @on-change="changePage" show-elevator show-sizer show-total @on-page-size-change="handlePageSize"
          :page-size-opts="[5, 20, 30, 40, 100]">
        </Page>
      </div>
    </div>
  </div>
</template>

<script>
import TreeComponent from '../../components/lmtreenobutton.vue';
export default {
  components: {
    TreeComponent
  },
  data() {
    return {
      tableData: [
        // {
        //    "number":1,
        //    "userNumber":"AAA",
        //    "userName":"曹操",
        //    "head":"xxx",
        //    "gender":"男",
        //    "birthday":"2025-03-12",
        //    "userPhone":"1233333",
        //    "department":"c",
        //    "department_action":"x"
        // }
      ], //表数据
      departmentSearch: 0, //部门搜索
      treeloding: true,
      page: 1,
      pagesize: 10,
      total: 0,
      formBaseItem: {
        lineUnit: "New York",
        sn: "二维码信息",
      },
      departmentTreeData: [],
      seachInput: {
        username: "", //用户名
        account: "", //用户名
        phone: "", //手机号
        mailbox: "", //邮箱
      },
      cityList: [
        {
          value: 'New York',
          label: 'New York'
        },
        {
          value: 'London',
          label: 'London'
        },
        {
          value: 'Sydney',
          label: 'Sydney'
        },
        {
          value: 'Ottawa',
          label: 'Ottawa'
        },
        {
          value: 'Paris',
          label: 'Paris'
        },
        {
          value: 'Canberra',
          label: 'Canberra'
        }
      ],
      selectnode: {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      },//当前选中的节点
      //  tableColumns: [
      //   {
      //     //type: "index2",
      //     title: "序号",
      //     key: "number",
      //     align: "center",
      //     // render: (h, params) => {
      //     //   return h(
      //     //     "span",
      //     //     params.index + (this.page - 1) * this.pagesize + 1
      //     //   );
      //     // },
      //   },
      //   {
      //     title: "用户名",
      //     key: "userNumber",
      //     align: "center",
      //   },
      //   {
      //     title: "姓名",
      //     key: "userName",
      //     align: "center",
      //   },
      //   {
      //     title: "头像",
      //     key: "head",
      //     align: "center",
      //   },
      //   {
      //     title: "性别",
      //     key: "gender",
      //     align: "center",
      //   },
      //   {
      //     title: "生日",
      //     key: "birthday",
      //     align: "center",
      //   },
      //   {
      //     title: "手机号",
      //     key: "userPhone",
      //     align: "center",
      //   },
      //   {
      //     title: "部门",
      //     key: "birthday",
      //     align: "center",
      //   },
      //   {
      //     title: "负责部门",
      //     slot: 'department_action',
      //     align: "center",
      //   },
      // ],
      tableColumns: [
        {
          type: "selection",
          align: "center",
        },
        {
          title: "用户名",
          key: "userNumber",
          align: "center",
        },
        {
          title: "姓名",
          key: "userName",
          align: "center",
        },
        {
          title: "工号",
          key: "worknumber",
          align: "center",
        },
        {
          title: "所属部门",
          key: "departmentname",
          align: "center",
        },
        {
          title: "手机号",
          key: "userPhone",
          align: "center",
        },
        {
          title: "维护人",
          key: "defender_name",
          align: "center",
        },
        {
          title: "维护时间",
          key: "createTime",
          align: "center",
        }
      ],
    };
  },
  mounted() {

  },
  created() {
    this.departmentTree();
    this.search();
  },
  methods: {
    CheckData() {
      console.log("aad");
    },

    Export() {

    },

    // 处理节点展开/收起事件
    handleToggleExpand() {
      // console.log('节点展开/收起:', node);
    },
    // 处理节点展开/收起事件
    programAhandleToggleExpand() {
      // console.log('节点展开/收起:', node);
    },
    programBhandleToggleExpand() {
      // console.log('节点展开/收起:', node);
    },
    programhandleToggleExpand() {
      // console.log('节点展开/收起:', node);
    },// 处理添加节点事件
    handleAddNode() {


    },
    // 处理编辑节点事件
    handleEditNode() {

    },
    // 处理删除节点事件
    handleDeleteNode() {

    },
    // 处理选中节点事件
    handleSelectNode(node) {
      console.log('选中节点:', node);
      this.selectnode = node;
    },
    handleRowChange() {

    },
    handleSelectRow() {

    },
    changePage() {

    },
    handlePageSize() {

    },
    selectOne(selection, row) {
      console.log("selectOne", selection, row);
    },
    selectAll(selection) {
      console.log("selectAll", selection);
    },
    departmentTree() {
      this.treeloding = true;
      this.$axiosgher
        .get("iotMdc/v1/MachineLocation/GetTreeList")
        .then((response) => {
          this.departmentTreeData = response.data;
        })
        .catch(() => { })
        .finally(() => {
          this.treeloding = false;
        });
    },
    search() {
      this.tableloading = true;
      var requestData = {
        page: this.page,
        pagesize: this.pagesize,
        ...this.seachInput,
        is_client: 1
      };
      this.$axios
        .get("api/User/GetList", {
          params: requestData,
        })
        .then((response) => {
          if (response.data.ret === 1) {
            let a = response.data.data.result;
            this.tableData = [...a, ...a];
            this.total = response.data.data.total;
          }
        })
        .catch(() => { })
        .finally(() => {
          this.tableloading = false;
        });
    },
  },
  computed: {

  },
};
</script>

<style lang="less" scoped>
.page {
  // float: left;
  overflow: hidden;
  // overflow: auto;
  height: 95%;

  .header {
    min-height: 50px;
    overflow: hidden;
    padding-top: 0px;
    padding-bottom: 0px;

  }

  .auto-resize-textarea {
    flex: 1;
    // min-height: 100px;
    // max-height: 60vh;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    resize: none;
    font-family: monospace;
    transition: height 0.2s ease;
    box-sizing: border-box;
  }

  .Seach-Line {
    margin-bottom: 0px;
  }

  .header-hd {
    height: 100px;
  }

  .body {
    padding-bottom: 80px;
  }

}

.hd {
  height: 120px !important;
  // margin-bottom: 30px;

}

.line2 {
  height: 60px !important;
}

.title {
  background-color: #515a6e;
}

.page-data-top {
  margin-bottom: 5%;
  margin-left: 2%;
}

.modal-body {
  height: 200px;
  width: 100%;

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
  width: 78%;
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
        /*使用flex布局 */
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
  width: 20%;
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
    margin-bottom: 15px;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中 */
    // background-color: #ccc;
  }

  .page-data-bodys {
    width: 100%;
    height: 100%;
    position: relative;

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

.form-item-info {
  display: inline-block;
  margin-right: 20px;
}

.ivu-tree-title {
  font-size: 12px !important;

  button {
    height: 25px !important;
  }
}
</style>