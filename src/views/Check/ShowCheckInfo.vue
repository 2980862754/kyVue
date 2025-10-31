<template>
  <div class="page">
    <div class="page-left">
      <div class="page-data-top">
        <h2>检测设备</h2>
      </div>
      <div class="page-data-bodys">
        <Spin
          size="large"
          fix
          :show="treeloding"
        ></Spin>
        <TreeComponent
          :loading="true"
          :data="departmentTreeData"
          style="width: 100%;height: 100%;"
          @toggle-expand="handleToggleExpand"
          @add-node="handleAddNode"
          @edit-node="handleEditNode"
          @delete-node="handleDeleteNode"
          @select-node="handleSelectNode"
        ></TreeComponent>
      </div>
    </div>
    <div class="page-right">
      <div
        class="header-hd"
        style="  display: flex;"
      >
        <div
          class="Seach-Line"
          style="overflow: auto; max-height: 200px;"
        >
          <Form :model="formBaseItem">
            <FormItem
              class="form-item-info"
              v-for="item in tableShowColums"
            >
              <template v-if="item.isCondition">
                <Text style="display: inline-block;">{{ item.title }}：</Text>
                <Input
                  v-if="item.queryType === 0 || item.queryType === 1"
                  v-model="formBaseItem[item.key]"
                  :placeholder="`请输入${item.title}`"
                  style="width: 100px;margin-right:15px;"
                />
                <DatePicker
                  v-else-if="item.queryType === 2"
                  size="default"
                  :id=item.key
                  type="datetimerange"
                  v-model="formBaseItem[item.key]"
                  confirm
                  transfer
                  placeholder=""
                  format="yyyy-MM-dd HH:mm:ss "
                  style="margin-right:15px;width: 320px"
                />
              </template>
            </FormItem>

            <FormItem class="form-item-info">
              <Button
                style="margin-right:15px;"
                type="success"
                icon="ios-search"
                @click="CheckDeviceInfo(formBaseItem)"
              >查询</Button>
              <Button
                style="margin-right:15px;"
                type="primary"
                @click="exportExcel(formBaseItem)"
              >导出</Button>
            </FormItem>
            <!-- <FormItem class="form-item-info">
              <Button style="margin-right:15px;" type="primary" icon="ios-cloud-download"
                @click="Export(formBaseItem)">导出</Button>
            </FormItem> -->
          </Form>

        </div>
      </div>
      <div class="body">
        <Table
          size="small"
          :loading="tableloading"
          @on-current-change="handleRowChange"
          @on-select="selectOne"
          @on-select-all="selectAll"
          @on-selection-change="handleSelectRow"
          highlight-row
          :data="tableData"
          :columns="tableColumns"
          :scroll="{ x: '100%' }"
          class="tableClass"
        >
          <template #action="{ row, index, column }">
            <Button
              type="primary"
              size="small"
              style="margin-right: 5px"
              @click="preview(row, index, column)"
            >查看报告</Button>
          </template>
        </Table>
        <Page
          style="float: right; margin-top: 20px;margin-right: 20px;"
          :total="total"
          :current="page"
          :page-size="pagesize"
          @on-change="changePage"
          show-elevator
          show-sizer
          show-total
          @on-page-size-change="handlePageSize"
          :page-size-opts="[10, 20, 30, 40, 100]"
        >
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
      ], //表数据
      departmentSearch: 0, //部门搜索
      treeloding: true,
      tableloading: false,
      page: 1,
      pagesize: 10,
      total: 0,
      formBaseItem: {
        sn: "二维码信息",
      },
      departmentTreeData: [],
      selectnode: null,//当前选中的节点
      tableColumns: [
        {
          title: "暂无",
          //key: "userNumber",
          align: "center",
        }
      ],
      tableSourceColums: [],
      tableShowColums: [],
    };
  },
  mounted() {

  },
  created() {
    this.departmentTree();
    //this.search();
  },
  methods: {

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
    calculateWidth(key) {
      // 根据数据的字符串长度动态计算宽度
      const maxLength = this.tableData.reduce((max, item) => {
        return Math.max(max, item[key].length);
      }, 0);
      return maxLength * 10; // 假设每个字符占用 10px
    },
    // 处理删除节点事件
    handleDeleteNode() {

    },
    getRealUrl(url) {
      const config = window.url || {};
      const isDevelopment = process.env.NODE_ENV === 'development';
      const baseURL = isDevelopment ? config.gherdev : config.gherpro;
      const modifiedUrl = url.replace(config.minio, baseURL);
      ////console.log("modifiedUrl", modifiedUrl);
      return modifiedUrl;
    },
    // 处理选中节点事件
    handleSelectNode(node) {
      this.selectnode = node;
      this.tableData = [];
      this.getTableColumnInfo(node);
    },
    getTableColumnInfo(node) {
      this.$axiosgher
        .get(`iotMdc/v1/Inspection/GetCheckColumns?mid=${node.daqMid}`)
        .then((response) => {
          const returnDatas = response.data;
          this.tableSourceColums = returnDatas;
          this.tableColumns = [];
          this.tableShowColums = [];
          this.formBaseItem = {};
          const minWidth = 120; // 设置最小列宽
          returnDatas?.forEach((item) => {
            if (item.visible) {
              this.tableShowColums.push(item);
              if (item.isLink) {
                this.tableColumns.push({
                  title: item.title,
                  key: item.key,
                  slot: 'action',
                  align: "center",
                  minWidth: minWidth, // 添加最小宽度
                  // render: (h, params) => {
                  //   // 获取当前行的链接值
                  //   // console.log("render", params);
                  //   //  console.log("render111", item.key);
                  //   const link = params.row[item.key];
                  //   // console.log("render1", link);
                  //   // 修改链接的 IP 地址
                  //   //const modifiedLink = this.getRealUrl(link);
                  //   const modifiedLink = "http://127.0.0.1:9002/distV5/img/CJW-2000-2电气原理图内江20140520(1)-2.pdf";
                  //   //const modifiedLink=  encodeURI(modifiedLink1);
                  //   // console.log("link：", link);
                  //   console.log("modifiedLink", modifiedLink);
                  //   return h(
                  //     "a",
                  //     {
                  //       attrs: {
                  //         href: "javascript:void(0);", // 避免点击链接跳转
                  //       },
                  //       on: {
                  //         click: (event) => {
                  //           // 阻止事件冒泡，避免触发行事件
                  //           event.stopPropagation();
                  //           // 阻止默认行为（虽然href是javascript:void(0)，但习惯加上）
                  //           event.preventDefault();
                  //           console.log("点击了链接，使用window.open打开");
                  //           window.open(modifiedLink, '_blank');
                  //         },
                  //         nativeOn: {
                  //           click: (e) => {
                  //             e.stopPropagation();
                  //           },
                  //           capture: true // 但是，在Vue2的渲染函数中，nativeOn不支持capture修饰符
                  //         }
                  //       }
                  //     },
                  //     "查看报告"
                  //   );
                  // },
                });
              }
              else {
                this.tableColumns.push({
                  title: item.title,
                  key: item.key,
                  align: "center",
                  minWidth: minWidth, // 添加最小宽度
                });
              }

            }
          });

        })
        .catch((e) => { alert(e) })
        .finally(() => {

        });
    },

    handleRowChange(e) {
      //console.log(555551, e);
    },
    handleSelectRow() {
      //console.log(55555);
    },
    changePage(page) {
      //console.log("change", size);
      this.page = page;
      this.CheckDeviceInfo(this.formBaseItem);
    },
    preview(row, index, column) {
      const columKey = column["key"];
      const url = row[columKey];
      //console.log("url", url);
      const realUrl = this.getRealUrl(url);
      //console.log("realUrl", realUrl);
      window.open(realUrl);

    },
    handlePageSize(size) {
      this.pagesize = size;
      this.CheckDeviceInfo(this.formBaseItem);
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
        .get("iotMdc/v1/Inspection/GetCheckMachineList")
        .then((response) => {
          this.departmentTreeData = response.data;
        })
        .catch(() => { })
        .finally(() => {
          this.treeloding = false;
        });
    },
    getSendDataInfoFromForm(form) {
      let arry = [];
      Object.keys(form).forEach(key => {
        const info = this.tableShowColums.find(item => item.key === key);
        //console.log("CheckDeviceInfo", info);
        if (info !== null && info !== undefined) {
          var sendInfo = {
            name: key,
            desc: true,
            orderBy: true
          };
          var type = "value";
          var value = form[key];
          switch (info.queryType) {
            case 1:
              type = "FuzzyValue";
              break;
            case 2:
              type = "DateRange";
              const dateArry = form[key];
              value[0] = (new Date(dateArry[0])).toLocaleString();
              value[1] = (new Date(dateArry[1])).toLocaleString();
              break;
          }
          sendInfo["type"] = type;
          sendInfo["value"] = value;
          arry.push(sendInfo);
        }
      });
      return arry;
    },
    getMaxLenString(datas, key) {
      var maxLen = 0;
      var returnString = "";
      datas.forEach(item => {
        if (key in item) {
          if (item[key].length > maxLen) {
            maxLen = item[key].length;
            returnString = item[key];
          }
        }
        else {
          return "NOT";
        }
      });

      return returnString;
    },
    CheckDeviceInfo(form) {
      this.tableloading = true;
      var conditions = this.getSendDataInfoFromForm(form)
      var requestData = {
        PageAndFilterInfo: {
          pageIndex: this.page,
          pageSize: this.pagesize,
        },

        Mid: this.selectnode.daqMid,
        //conditions: 
      };
      if (conditions !== null && conditions.length > 0)
        requestData["PageAndFilterInfo"]["conditions"] = conditions;

      this.$axiosgher
        .post("iotMdc/v1/Inspection/GetCheckResultPageList", {
          ...requestData,
        })
        .then((response) => {
          const responseData = response.data;
          if (responseData !== null) {
            this.total = responseData.totalCount;
            this.page = responseData.pageIndex;
            this.pagesize = responseData.pageSize;
            if (responseData.currentPageData !== null && responseData.currentPageData.length > 0) {
              // this.tableColumns.forEach(item => {
              //   const maxString = this.getMaxLenString(responseData.currentPageData, item.key);
              //   if (maxString !== "NOT" && maxString.length!==0) {
              //     item.width = `${maxString.length}px`;
              //     console.log(item.key, item.width);
              //   }

              // });
              this.tableData = responseData.currentPageData;
              //console.log("xxx", this.tableColumns);


            }

          }

        })
        .catch((e) => { alert(e); })
        .finally(() => {
          this.tableloading = false;
        });
    },
    exportExcel(form) {
      this.tableloading = true;
      var conditions = this.getSendDataInfoFromForm(form)
      var requestData = {
        PageAndFilterInfo: {
          pageIndex: this.page,
          pageSize: this.pagesize,
        },

        Mid: this.selectnode.daqMid,
        //conditions: 
      };
      if (conditions !== null && conditions.length > 0)
        requestData["PageAndFilterInfo"]["conditions"] = conditions;

      this.$axiosgher
        .post("iotMdc/v1/Inspection/GetCheckResultPageListV1", {
          ...requestData,
        })
        .then((response) => {
        let resData = response.data;
        if (resData) {
          try {
            resData = resData;
          } catch (e) {
            resData = null;
          }
        }
        const excelUrl = resData?.data;
        if (excelUrl) {
          const link = document.createElement('a');
          link.href = excelUrl;
          // 提取文件名
          const fileName = excelUrl.split('/').pop().split('?')[0] || '导出数据.xlsx';
          link.download = fileName;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          this.$Message && this.$Message.error ? this.$Message.error('未获取到导出文件链接') : alert('未获取到导出文件链接');
        }
        })
        .catch((e) => { alert(e); })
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
  // margin-right: 20px;
}

.ivu-tree-title {
  font-size: 12px !important;

  button {
    height: 25px !important;
  }
}
</style>