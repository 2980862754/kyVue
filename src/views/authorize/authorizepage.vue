<template>
  <div class="page">
    <div class="header">
      <div class="Seach-Line">
        <div class="filter">
          <label for="">模板名称：</label>
          <Input size="small" clearable v-model="seachInput.name"></Input>
        </div>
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
    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="1225" class="custom-modal">
      <div class="modal-content">
        <div class="config-container">
          <div class="config-row">
            <label class="config-label">模版名称：</label>
            <Input size="small" v-model="formData.name" clearable style="width: 160px;"></Input>
          </div>
          <div class="config-row">
            <label class="config-label">推送方式：</label>
            <CheckboxGroup v-model="formData.pushMethods">
              <Checkbox class="checkbox-item" label="小程序推送">小程序推送</Checkbox>
              <Checkbox class="checkbox-item" label="站内消息">站内消息 </Checkbox>
              <Checkbox class="checkbox-item" label="飞鸽传书">飞鸽传书 </Checkbox>
            </CheckboxGroup>
          </div>
        </div>
        <div class="table-container">
          <!-- 表头 -->
          <div class="table-header">
            <div class="table-header-cell">审批顺序</div>
            <div class="table-header-cell">节点名称</div>
            <div class="table-header-cell">会签方式</div>
            <div class="table-header-cell">指定审批人</div>
            <div class="table-header-cell">操作</div>
          </div>
          <!-- 表格主体 -->
          <div class="table-body">
            <div class="table-row" v-for="(item, index) in list" :key="index" :ref="`itemRef${index}`">
              <div class="table-cell">
                <div class="sequence-number">{{ index + 1 }}</div>
              </div>
              <div class="table-cell">
                <Select size="small" class="node-select" @on-change="nodeclick(item)" filterable
                  v-model="item.nodeselect">
                  <Option v-for="option in cityList" :value="option" :key="option.value">{{ option.label }}</Option>
                </Select>
              </div>
              <div class="table-cell">
                <RadioGroup size="small" v-model="item.disabled_group" v-if="shouldShow(item)">
                  <Radio label="任意一人"></Radio>
                  <Radio label="多人会签"></Radio>
                </RadioGroup>
                <label v-if="!shouldShow(item)">请配置右边的通知人：</label>
              </div>
              <div class="table-cell">
                <Select size="small" :max-tag-count="1" v-model="item.select_person" filterable multiple
                  style="width:220px;">
                  <Option v-for="option in item.person_item" :value="option.value" :key="option.value">{{ option.label
                  }}</Option>
                </Select>
              </div>
              <div class="table-cell">
                <div class="action-button" @click="addtoExamine(item, index)">
                  <Icon type="ios-add-circle" size="35" />
                </div>
                <div class="action-button" style="margin-left: 0px;" @click="dletetoExamine(item, index)">
                  <Icon type="ios-remove-circle" size="35" />
                </div>
              </div>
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
      list: [
        {
          select_person: [], // 选择的人集合
          disabled_group: "任意一人",
          nodeselect: null,
          person_item: []
        }
      ],
      cityList: [],
      baseurl: this.$axios.defaults.baseURL,
      backgroundImageUrl: "img/shangchuan.png",
      modal: false,
      modal_title: "",
      add_button: false, // 按钮防抖
      tableloading: false,
      start_time: "",
      end_time: "",
      tableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h("span", params.index + (this.page - 1) * this.pagesize + 1);
          },
          width: 80
        },
        {
          title: "模板名称",
          key: "name",
          align: "left",
          width: 150
        },
        {
          title: "审批节点",
          key: "approvalNodeName",
          align: "left",
          width: 500
        },
        {
          title: "创建时间",
          key: "createTime",
          align: "left",
          width: "auto"
        }
      ],
      page: 1,
      pagesize: 10,
      total: 0,
      tableData: [],
      tablecheckRow: [], // 多选框列表数据
      tableheight: 450,
      tableRow: [], // 当前选中的行
      formData: {
        id: 0,
        name: "",
        pushMethods: [] // 新增变量用于存储选中的推送方式
      },
      seachInput: {
        name: ""
      },
      DateRg: [],
      userdata: []
    };
  },
  mounted() { },
  created() {
    this.search();
    this.Init();
  },
  methods: {
    shouldShow(item) {
      if (item.nodeselect === null) {
        return true;
      }
      return item.nodeselect.label !== "通知";
    },
    nodeclick(item) {
      item.select_person = [];
      if (item.nodeselect === null) {
        item.person_item = this.userdata;
        return;
      }
      if (item.nodeselect.label === "客户审核") {
        item.person_item = this.userdata.filter(p => p.is_client === 1);
        return;
      }
      item.person_item = this.userdata;
    },
    lodingnode(item) {
      if (item.nodeselect.label === "客户审核") {
        item.person_item = this.userdata.filter(p => p.is_client === 1);
        return;
      }
      item.person_item = this.userdata;
    },
    Init() {
      this.$axios
        .get("api/audittemplate/GetApprovalName", {})
        .then((response) => {
          if (response.data.ret === 1) {
            this.cityList = response.data.data;
          }
        })
        .catch((error) => { })
        .finally(() => { });
      this.$axios
        .get("api/audittemplate/GerUserList", {})
        .then((response) => {
          if (response.data.ret === 1) {
            this.userdata = response.data.data;
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },
    GetUserList() { },
    addtoExamine(item, index) {
      var data = {
        select_person: [], // 选择的人集合
        disabled_group: "任意一人",
        nodeselect: null,
        person_item: []
      };
      this.list.splice(index + 1, 0, data);
      console.log(this.list.length - index);
      if (this.list.length >= 5 && this.list.length - index <= 3) {
        // 使用 $nextTick 确保 DOM 更新完成
        this.$nextTick(() => {
          // 获取新添加元素的引用
          const newElement = this.$refs[`itemRef${index + 1}`];
          if (newElement && newElement[0]) {
            // 滚动到新元素的位置
            newElement[0].scrollIntoView({
              behavior: "smooth", // 平滑滚动
              block: "start" // 滚动到元素的顶部
            });
          }
        });
      }
    },
    dletetoExamine(item, index) {
      if (this.list.length === 1) {
        this.$Message.error("无法删除最后一个节点哦！");
        return;
      }
      this.list.splice(index, 1);
    },
    selectime(value) {
      this.start_time = value[0];
      this.end_time = value[1];
    },
    // 查询
    search() {
      this.tableloading = true;
      var data = {
        page: this.page,
        pageSize: this.pagesize,
        start_time: this.start_time
          ? new Date(this.start_time).toISOString()
          : null,
        end_time: this.end_time
          ? new Date(this.end_time).toISOString()
          : null,
        name: this.seachInput.name
      };
      this.$axios
        .post("api/audittemplate/GetList", data)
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
    // 添加按钮点击事件
    Add() {
      this.modal = true;
      this.modal_title = "添加";
      this.formData = {
        id: 0,
        name: "",
        pushMethods: [] // 初始化推送方式为空数组
      };
      this.list = [
        {
          select_person: [], // 选择的人集合
          disabled_group: "任意一人",
          nodeselect: null,
          person_item: []
        }
      ];
    },
    // 弹窗添加按钮点击事件
    modal_add() {
      this.add_button = true;
      var data = {
        ...this.formData,
        item: this.list
      };
      this.$axios
        .post("api/audittemplate/Add", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("添加成功！");
            this.modal = false;
            this.search();
            this.formData = {
              id: 0,
              name: "",
              pushMethods: [] // 重置推送方式为空数组
            };
            this.tableRow = [];
            this.list = [
              {
                select_person: [], // 选择的人集合
                disabled_group: "任意一人",
                nodeselect: null,
                person_item: []
              }
            ];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    // 修改按钮点击事件
    Edite() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      this.modal = true;
      this.modal_title = "修改";
      this.formData.id = this.tableRow.id;
      this.formData.name = this.tableRow.name;
      // alert(JSON.stringify(this.tableRow.pushMethods));
      this.formData.pushMethods = this.tableRow.pushMethods
        ? this.tableRow.pushMethods.split(',')
        : [];
      this.list = this.tableRow.item;
      // 确保 nodeselect 是 cityList 中的对象引用
      this.list.forEach((item) => {
        if (item.nodeselect) {
          const matchingOption = this.cityList.find(
            (option) => option.value === item.nodeselect.value
          );
          if (matchingOption) {
            item.nodeselect = matchingOption;
          }
        }
        this.lodingnode(item); // 复用 nodeclick 方法的逻辑
      });
    },
    // 弹窗保存按钮添加点击事件
    modal_save() {
      this.add_button = true;
      var data = {
        ...this.formData,
        item: this.list
      };
      this.$axios
        .post("api/audittemplate/Edite", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("修改成功！");
            this.modal = false;
            this.search();
            this.formData = {
              id: 0,
              name: "",
              pushMethods: [] // 重置推送方式为空数组
            };
            this.tableRow = [];
            this.list = [
              {
                select_person: [], // 选择的人集合
                disabled_group: "任意一人",
                nodeselect: null,
                person_item: []
              }
            ];
          }
        })
        .catch((error) => { })
        .finally(() => {
          this.add_button = false;
        });
    },
    // 删除按钮点击事件
    Delete() {
      if (this.tableRow.length === 0) {
        this.$Message.error("请选择一行数据");
        return;
      }
      var data = {
        id: this.tableRow.id
      };
      this.$Modal.confirm({
        title: "提示",
        content: "<p>您确认要删除这条数据吗？</p>",
        loading: true,
        onOk: () => {
          this.$axios
            .post("api/audittemplate/delete", data)
            .then((response) => {
              if (response.data.data === "1") {
                this.$Message.success("删除成功！");
                this.search();
                this.tableRow = [];
              }
            })
            .catch((error) => { })
            .finally(() => {
              this.$Modal.remove();
            });
        }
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
    // 上传图片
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
            if (result.ret === 1) {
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
    }
  },
  computed: {
    tableHeight() {
      return this.pagesize > 10 ? this.tableheight : undefined;
    }
  }
};
</script>

<style lang="less" scoped>
/* 弹窗样式 */
.custom-modal {
  .modal-content {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;

    /* 配置区域样式 */
    .config-container {
      display: flex;
      flex-direction: column;
      gap: 15px;
      // background-color: #f9f9f9;
      padding: 15px;
      border-radius: 5px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      // border: 1px solid rgba(0, 0, 0, 0.1);

      .config-row {
        display: flex;
        align-items: center;
        gap: 10px;

        .config-label {
          font-weight: bold;
          width: 120px;
          text-align: right;
          font-size: 12px;
        }

        .checkbox-item {
          margin-right: 15px;
          font-size: 12px;
        }
      }
    }

    /* 表格区域样式 */
    .table-container {
      .table-header {
        display: flex;
        background-color: var(--modal-header-bg-color);
        font-weight: bold;
        color: white;

        .table-header-cell {
          flex: 1;
          padding: 10px;
          font-size: 12px;
          text-align: center;
        }
      }

      .table-body {
        display: flex;
        flex-direction: column;

        .table-row {
          display: flex;
          align-items: center;
          border-bottom: 1px solid #e0e0e0;
          padding: 10px 0;

          .table-cell {
            flex: 1;
            text-align: center;
            display: flex;
            justify-content: center;
            align-items: center;

            .sequence-number {
              width: 30px;
              height: 30px;
              border-radius: 15px;
              text-align: center;
              line-height: 30px;
              background-color: var(--modal-header-bg-color);
              color: white;
            }

            .node-select {
              width: 100%;
            }

            .action-button {
              cursor: pointer;
              margin: 0 5px;
              color: var(--modal-header-bg-color);
              ;

              &:hover {
                opacity: 0.7;
              }
            }
          }
        }
      }
    }
  }
}
</style>