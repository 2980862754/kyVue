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
      <Tabs value="name1">

        <TabPane label="基本信息" name="baseInfo">
          <div>
            <Card style="width:100%">
              <template #title>
                <Icon type="ios-film-outline"></Icon>
                人员基本信息
              </template>
              <div class="card-body-V2" style="display: inline-block;">
                <Form :model="formBaseItem">
                  <FormItem>
                    <p>上班时间： {{ formBaseItem.startTime }}</p>
                  </FormItem>
                  <FormItem>
                    <p>下班时间：{{ formBaseItem.endTime }}</p>
                  </FormItem>
                  <FormItem>
                    <h2 style="display: inline-block;">当前班次：</h2>
                    <Space direction="vertical" size="large">
                      <RadioGroup v-model="formBaseItem.radio" type="button" button-style="solid">
                        <Radio label="白班"></Radio>
                        <Radio label="晚班"></Radio>
                      </RadioGroup>
                    </Space>
                  </FormItem>
                  <FormItem>
                    <p>班次时间：{{ formBaseItem.timeSpace }}</p>
                  </FormItem>
                  <FormItem>
                    <Button size="large" style="width: 300px;" type="info"
                      @click="handleBaseSumbit(formBaseItem)">保存</Button>
                  </FormItem>

                </Form>

              </div>
              <div class="card-body-right" style="display: inline-block;margin-left: auto;">
                <Button size="large" style="width: 100px;height: 150px;margin-bottom: 50px;" :type="upWork"
                  @click="handleCheckSumbit(formCheckItem)">上班</Button>
                <Button size="large" style="width: 100px;height: 150px;" :type="downWork"
                  @click="handleCheckSumbit(formCheckItem)">下班</Button>
              </div>
            </Card>
          </div>
        </TabPane>

        <TabPane label="检验" name="checkInfo">
          <div>
            <Card style="width:100%">
              <template #title>
                <Icon type="ios-film-outline"></Icon>
                检验信息
              </template>
              <div class="card-body">
                <Form :model="formCheckItem">
                  <FormItem>
                    <Input v-model="formCheckItem.input" placeholder="请刷二维码信息" size="large" style="width: 350px;" />
                  </FormItem>
                  <FormItem>
                    <Space direction="vertical" size="large"
                      style="display: flex;margin-top: 30px;margin-bottom: 50px;">
                      <RadioGroup v-model="formCheckItem.radio">
                        <Radio label="合格" style="margin-right: 100px;"></Radio>
                        <Radio label="不合格"></Radio>
                      </RadioGroup>
                    </Space>
                  </FormItem>
                  <FormItem>
                    <Button size="large" style="width: 300px;" type="info"
                      @click="handleCheckSumbit(formCheckItem)">保存</Button>
                  </FormItem>

                </Form>

              </div>

            </Card>
          </div>
        </TabPane>





      </Tabs>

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
      departmentTreeData: [],
      selectnode: {
        name: '',
        parentname: '',
        code: null,
        remok: null,
      },//当前选中的节点
      formCheckItem: {
        input: "",
        radio: "不合格"
      },
      upWork: "info",
      downWork: "default",
      formBaseItem: {
        startTime: "1111",
        endTime: "",
        radio: "白班",
        timeSpace: "",
      }
    };
  },
  mounted() {

  },
  created() {
    this.departmentTree();
  },
  methods: {
    Add() {
      console.log("aad");
    },
    Import() {

    },
    Export() {

    },
    Delete() {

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
    handleCheckSumbit(form) {
      console.log("form", form)
    },
    handleBaseSumbit(form) {
      console.log("form", form)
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

  .card-body {
    width: 50%;
    margin: auto;
    // background-color: red;
    text-align: center;
    /* 水平居中 */
    justify-content: center;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中 */
  }

  .card-body-right {
    width: 5%;
    margin-right: auto;
  }

  .card-body-V2 {
    width: 50%;
    margin-left: 30%;

    // background-color: red;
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
    height: 65px;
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

.ivu-tree-title {
  font-size: 12px !important;

  button {
    height: 25px !important;
  }
}
</style>