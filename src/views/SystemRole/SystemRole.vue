<template>
  <div class="page">
    <div class="page-left">
      <div class="page-left-top">
        <Select v-model="departmentSearch" clearable filterable @on-change="changge" placeholder="搜索权限组">
          <Option v-for="(item, index) in PermissionGroupDropdown" :value="item.name" :label="item.name" :key="index">
          </Option>
        </Select>
        <Button @click="openAddModal">添加</Button>
      </div>
      <div class="page-data-bodys">
        <Spin size="large" fix :show="getTableDataLoading"></Spin>
        <ul>
          <li v-for="(node, index) in tableData" :key="node.id" :class="{ 'node-selected': node.selected }"
            @click="selectNode(node)">
            <div class="node-container">
              <span class="node-title">{{ node.name }}</span>
              <div class="node-actions">
                <Icon type="ios-create-outline" @click.stop="editNode(node)" class="action-icon" />
                <Icon type="ios-remove" @click.stop="deleteNode(node)" class="action-icon" />
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
    <div class="page-right body">
      <Tabs value="name1" @on-click="handleTabClick" style="width: 100%;height: 100%; " @type="'card'">
        <TabPane label="用户管理" name="name3"
          style="padding-left: 20px;padding-right: 20px; position: relative; width: 100%; height: 100%;min-height: 800px; ">
          <div class="Seach-Line">
            <div class="filter">
              <label for="">用户名称：</label>
              <Input size="small" clearable v-model="searchInput.username"></Input>
            </div>
            <Button style="margin-top: 10px;margin-left: 20px;" type="primary" icon="ios-search"
              @click="searchUser()">查询</Button>
            <Button style="margin-top: 10px;margin-left: 20px;" type="success" icon="md-add-circle"
              @click="addUser()">添加</Button>

            <Button style="margin-top: 10px;margin-left: 20px;" type="warning" icon="md-create"
              @click="editUser()">修改</Button>

          </div>

          <div style="width: 100%;max-height: 600px;overflow: auto;margin-top: 50px; ">
            <Table size="small" :loading="userTableLoading" @on-current-change="handleUserRowChange"
              @on-selection-change="handleUserSelectRow" highlight-row :data="userTableData" :columns="userTableColumns"
              class="tableClass"></Table>

          </div>
          <div class="page_fy">
            <div class="pages">
              <Page :total="userTotal" :current="userPage" @on-change="changeUserPage" show-elevator show-sizer
                show-total @on-page-size-change="handleUserPageSize" :page-size-opts="[10, 20, 30, 40, 100]"></Page>
            </div>
          </div>
        </TabPane>
        <TabPane label="功能权限" name="name1" style="padding-left: 20px;padding-right: 20px; position: relative; ">
          <Spin size="large" fix :show="getFunctionLoading"></Spin>
          <template v-if="permissionSystems.length > 0">
            <div class="save-button-container">
              <Button type="primary" icon="md-create" @click="saveFunctionPermissions">保存</Button>
            </div>
          </template>
          <div class="modal-body-Left">
            <template v-if="permissionSystems.length > 0">
              <div class="modal-body-Left-item" v-for="(system, systemIndex) in permissionSystems" :key="systemIndex">
                <div class="system-title">{{ system.name }}</div>
                <div class="system-content">
                  <div v-for="(group, groupIndex) in system.groups" :key="groupIndex" class="group-item">
                    <div class="group-title">{{ group.name }}</div>
                    <div v-for="(module, moduleIndex) in group.modules" :key="moduleIndex" class="module-content-item">
                      <div class="module-title">{{ module.name }}</div>
                      <div class="checkbox-row">
                        <Checkbox v-model="module.allSelected" @on-change="toggleSelectAll(module)"
                          class="select-all-checkbox">
                          全选
                        </Checkbox>
                        <CheckboxGroup v-model="module.selectedActions">
                          <Checkbox v-for="(action, actionIndex) in module.actions" :key="actionIndex"
                            :label="action.name" v-model="action.is_selected"
                            @on-change="updateActionSelection(module, action)"></Checkbox>
                        </CheckboxGroup>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <p class="no-data-text">暂无数据</p>
            </template>
          </div>
        </TabPane>
        <TabPane label="菜单设置" name="name2"
          style="padding-left: 20px;padding-right: 20px; position: relative; width: 100%; height: 100%;">
          <Spin size="large" fix :show="getRoleMenuChildLoading"></Spin>
          <template v-if="Menudata.length > 0">
            <div class="save-button-container">
              <Button type="primary" icon="md-create" @click="SaveRoleMenu">保存</Button>
            </div>
          </template>
          <Tree v-if="Menudata.length > 0" show-checkbox :data="Menudata" @on-select-change="Three_on_select"></Tree>
          <p v-if="Menudata.length == 0" class="no-data-text">暂无数据</p>
        </TabPane>
      </Tabs>
    </div>
    <Modal v-model="modal" :title="modalTitle" :loading="loading" :width="330">
      <div class="modal-body">
        <div class="modal-filter">
          <label for=""><i>*</i>权限组名称：</label>
          <Input size="small" v-model="editGroupName"></Input>
        </div>
      </div>
      <template #footer>
        <Button @click="modal = false">取消</Button>
        <Button type="primary" :loading="addButton" @click="saveEdit">保存</Button>
      </template>
    </Modal>
    <Modal v-model="userModal" :title="userModalTitle" :width="450">
      <div class="modal-body" style="height: 80px; width: 100%;">
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>选择用户：</label>
            <div class="modal-Inputs">
              <Select size="small" v-model="From.user_id" filterable>
                <Option v-for="option in userList" :value="option.id" :key="option.value">{{ option.name
                }}
                </Option>
              </Select>
            </div>
          </div>

        </div>
        <div class="modal-body-line">
          <div class="modal-filter">
            <label for=""><i>*</i>选择权限组：</label>
            <div class="modal-Inputs">
              <Select size="small" v-model="From.role_id" filterable>
                <Option v-for="option in roleLists" :value="option.id" :key="option.value">{{ option.name
                }}
                </Option>
              </Select>
            </div>
          </div>

        </div>
      </div>
      <template #footer>
        <Button @click="userModal = false">取消</Button>
        <Button :loading="save_button" type="primary" @click="saveUser">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { resolveComponent } from 'vue';
import TreeComponent from '../../components/lmtreenobutton.vue';

export default {
  components: {
    TreeComponent
  },
  data() {
    return {
      save_button: false,
      getTableDataLoading: false,
      getFunctionLoading: false,
      getRoleMenuChildLoading: false,
      getPermissionGroupDropdownLoading: false,
      deleteNodeLoading: false,
      saveEditLoading: false,
      PermissionGroupDropdown: [],
      PermissionGroup: "",
      tableData: [],
      modal: false,
      modalTitle: '',
      addButton: false,
      editGroupName: '',
      selectedNode: null,
      permissionSystems: [],
      row: null,
      Menudata: [],
      modal2: false,
      tab_name: '',
      // 用户管理页数据
      userTableLoading: false,
      userTableData: [],
      userTableColumns: [
        {
          type: "index2",
          title: "序号",
          key: "xuhao",
          align: "center",
          render: (h, params) => {
            return h(
              "span",
              params.index + (this.userPage - 1) * this.userPagesize + 1
            );
          },
          width: 80,
        },
        {
          title: "用户名",
          key: "userName",
          align: "left",
          width: 180,
        },
        {
          title: "角色",
          key: "role_name",
          align: "left",

        },

        {
          title: "操作",
          key: "action",
          align: "center",
          render: (h, params) => {
            return h("div", [
              h("span", {
                style: { color: "red", cursor: "pointer" },
                onClick: () => {

                  console.log(params.row);

                  this.deleteUser(params.row);
                  // this.Delete(params.row)
                }
              }, "删除")
            ]);
          }
        }
      ],
      userPage: 1,
      userPagesize: 10,
      userTotal: 0,
      searchInput: {
        username: ''
      },
      userModal: false,
      userModalTitle: '',

      roleList: [],
      currentUser: null,
      userList: [],
      roleLists: [],
      From: {
        role_id: 0,
        user_id: 0

      },
      TabRows: null,

    };
  },
  mounted() {


  },
  created() {
    this.getTableData();
    this.GetPermissionGroupDropdown();
    this.searchUser();
    this.GetSelect();
  },
  methods: {
    GetSelect() {
      this.$axios
        .get("api/SystemRole/GetSelectRole",)
        .then((response) => {
          if (response.data.ret === 1) {

            this.userList = response.data.data.userList;
            this.roleLists = response.data.data.roleList;
          }
        })
        .catch((error) => {

        })
        .finally(() => {

        });
    },
    Three_on_select(tree) {
      console.log(tree);
    },
    handleTabClick(name) {
      this.tab_name = name;
      if (name === 'name2') { // 菜单设置
        if (this.row) {
          this.GetRoleMenuChild();
        }
      } else if (name === 'name3') { // 用户管理
        this.searchUser();
      }


    },
    GetRoleMenuChild() {
      if (!this.row) {
        return;
      }
      const data = {
        role_id: this.row.id,
      };
      this.getRoleMenuChildLoading = true;
      this.$axios
        .get("api/SystemRole/GetRoleMenuChild", { params: data })
        .then((response) => {
          if (response.data.ret === 1) {
            this.Menudata = response.data.data.menudata;
          }
        })
        .catch((error) => {
          console.error('获取菜单子项数据失败:', error);
        })
        .finally(() => {
          this.getRoleMenuChildLoading = false;
        });
    },
    saveFunctionPermissions() {
      if (!this.row) {
        this.$Message.error('请先选择一个权限组');
        return;
      }

      const data = {
        id: this.row.id,
        permissionSystems: this.permissionSystems
      };
      this.getFunctionLoading = true;
      this.$axios
        .post("api/SystemRole/SaveRole", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");
            this.GetRoleMenuChild();
          } else {
            this.$Message.error("操作失败！");
          }
        })
        .catch((error) => {
       
        })
        .finally(() => {
          this.getFunctionLoading = false;
        });
    },
    SaveRoleMenu() {
      if (!this.row) {
        this.$Message.error('请先选择一个权限组');
        return;
      }

      const data = {
        id: this.row.id,
        menudata: this.Menudata
      };

      this.$axios
        .post("api/SystemRole/SaveRoleMenu", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");
            this.GetRoleMenuChild();
          } else {
            this.$Message.error("操作失败！");
          }
        })
        .catch((error) => {
          console.error('保存菜单设置失败:', error);

        })
        .finally(() => {
          this.getRoleMenuChildLoading = false;
        });
    },
    GetFunction() {
      if (!this.row) {
        return;
      }

      const params = {
        role_id: this.row.id
      };
      this.getFunctionLoading = true;
      this.$axios
        .get("api/SystemRole/GetFunction", { params })
        .then((response) => {
          if (response.data.ret === 1) {
            this.permissionSystems = response.data.data.permissionSystems;
          } else {
            this.$Message.error("获取功能权限失败！");
          }
        })
        .catch((error) => {
          console.error('获取功能权限数据失败:', error);
          this.$Message.error("网络错误，请稍后重试！");
        })
        .finally(() => {
          this.getFunctionLoading = false;
        });
    },
    GetPermissionGroupDropdown() {
      this.getPermissionGroupDropdownLoading = true;
      this.$axios
        .get("api/SystemRole/GetPermissionGroupDropdown")
        .then((response) => {
          if (response.data.ret === 1) {
            this.PermissionGroupDropdown = response.data.data;
          }
        })
        .catch((error) => {
          console.error('获取权限组下拉列表数据失败:', error);
        })
        .finally(() => {
          this.getPermissionGroupDropdownLoading = false;
        });
    },
    toggleSelectAll(module) {
      const shouldSelectAll = module.allSelected;
      module.actions.forEach(action => {
        action.is_selected = shouldSelectAll;
      });
      module.selectedActions = shouldSelectAll
        ? module.actions.map(action => action.name)
        : [];
    },
    updateActionSelection(module, action) {
      // 更新单个操作的选择状态
      const isSelected = action.is_selected;

      // 更新模块的全选状态
      module.allSelected = module.actions.every(a => a.is_selected);

      // 更新选中的操作列表
      module.selectedActions = module.actions
        .filter(a => a.is_selected)
        .map(a => a.name);
    },
    handleCheckboxClick(value) {
      console.log(value);
    },
    changge(value) {
      this.PermissionGroup = value;
      this.getTableData();
    },
    getTableData() {
      const data = {
        page: 1,
        pagesize: 99999999,
        name: this.PermissionGroup
      };
      this.getTableDataLoading = true;
      this.$axios
        .post("api/SystemRole/GetList", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.tableData = response.data.data.result;
          }
        })
        .catch((error) => {
          console.error('获取权限组数据失败:', error);
        })
        .finally(() => {
          this.getTableDataLoading = false;
        });
    },
    openAddModal() {
      this.modal = true;
      this.modalTitle = '添加权限组';
      this.editGroupName = '';
      this.selectedNode = null;
    },
    editNode(node) {
      this.modal = true;
      this.modalTitle = '修改权限组';
      this.editGroupName = node.name;
      this.selectedNode = node;
    },
    deleteNode(node) {
      this.$Modal.confirm({
        title: '提示',
        content: '<p>您确认要删除这个权限组吗？</p>',
        loading: true,
        onOk: () => {
          this.deleteNodeLoading = true;
          this.$axios
            .post("api/SystemRole/delete", { id: node.id })
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success('删除成功！');
                this.getTableData();
                if (this.row && this.row.id === node.id) {
                  this.row = null;
                  this.permissionSystems = [];
                  this.Menudata = [];
                }
              } else {
                this.$Message.error('删除失败！');
              }
            })
            .catch((error) => {

            })
            .finally(() => {
              this.deleteNodeLoading = false;
              this.$Modal.remove();
            });
        }
      });
    },
    selectNode(node) {
      this.clearSelection();
      node.selected = true;
      this.row = node;
      this.GetFunction();
      this.searchUser();
      this.GetRoleMenuChild();
    },
    clearSelection() {
      this.tableData.forEach(item => {
        item.selected = false;
      });
    },
    saveEdit() {
      if (!this.editGroupName.trim()) {
        this.$Message.error('权限组名称不能为空');
        return;
      }

      this.addButton = true;
      this.saveEditLoading = true;

      if (this.selectedNode) {
        // 修改操作
        this.$axios
          .post("api/SystemRole/Edite", { id: this.selectedNode.id, name: this.editGroupName })
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success('修改成功！');
              this.modal = false;
              this.editGroupName = '';
              this.selectedNode = null;
              this.getTableData();
              if (this.row && this.row.id === this.selectedNode.id) {
                this.row.name = this.editGroupName;
              }
            } else {
              this.$Message.error('修改失败！');
            }
          })
          .catch((error) => {
            console.error('修改权限组失败:', error);
            this.$Message.error("网络错误，请稍后重试！");
          })
          .finally(() => {
            this.addButton = false;
            this.saveEditLoading = false;
          });
      } else {
        // 添加操作
        this.$axios
          .post("api/SystemRole/Add", { name: this.editGroupName })
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success('添加成功！');
              this.modal = false;
              this.editGroupName = '';
              this.getTableData();
            } else {
              this.$Message.error('添加失败！');
            }
          })
          .catch((error) => {
            console.error('添加权限组失败:', error);
            this.$Message.error("网络错误，请稍后重试！");
          })
          .finally(() => {
            this.addButton = false;
            this.saveEditLoading = false;
          });
      }
    },


    searchUser() {


      this.userTableLoading = true;
      const data = {
        page: this.userPage,
        pagesize: this.userPagesize,
        ...this.searchInput,
        role_id: this.row != null ? this.row.id : 0
      };

      console.log(this.row);
      console.log(data);

      this.$axios
        .post("api/SystemRole/GetRouleUserList", data)
        .then((response) => {
          if (response.data.ret === 1) {
            this.userTableData = response.data.data.result;
            this.userTotal = response.data.data.total;
          }
        })
        .catch((error) => {
          console.error('获取用户列表失败:', error);
        })
        .finally(() => {
          this.userTableLoading = false;
        });
    },
    addUser() {
      this.userModal = true;
      this.userModalTitle = '添加';
      this.From = {
        role_id: 0,
        user_id: 0

      }

    },
    editUser() {
      this.userModal = true;
      this.userModalTitle = '编辑';
      if (this.TabRows == null) {
        this.$Message.error('请选择一行数据！');
        return;
      }

      this.From.role_id = this.TabRows.role_id;
      this.From.user_id = this.TabRows.userId;



    },
    deleteUser(row) {
      this.$Modal.confirm({
        title: '提示',
        content: `<p>您确认要删除用户的权限数据吗？</p>`,
        onOk: () => {
          this.$axios
            .post("api/SystemRole/DeleteUserRole", { user_id: row.userId })
            .then((response) => {
              if (response.data.ret === 1) {
                this.$Message.success('操作成功！');
                this.searchUser();
              }
            })
            .catch((error) => {

            });
        }
      });
    },
    saveUser() {

      if (this.From.user_id == 0) {
        this.$Message.error('请选择用户！');
        return;
      }
      if (this.From.role_id == 0) {
        this.$Message.error('请选择权限！');
        return;
      }

      var data = {
        ...this.From

      };

      console.log(data);

      this.save_button = true;

      if (this.userModalTitle == "添加") {
        this.$axios
          .post("api/SystemRole/AddUserRole", data)
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success('操作成功！');
              this.searchUser();
              this.userModal = false;
            }
          })
          .catch((error) => {

          }).finally(() => {
            this.save_button = false;

          });

        return;

      }


      if (this.userModalTitle == "编辑") {
        this.$axios
          .post("api/SystemRole/EditeUserRole", data)
          .then((response) => {
            if (response.data.ret === 1) {
              this.$Message.success('操作成功！');
              this.searchUser();
              this.userModal = false;

            }
          })
          .catch((error) => {

          }).finally(() => {
            this.save_button = false;

          });


        return;

      }




    },
    handleUserRowChange(row) {
      this.TabRows = row;
      // 用户表格行选中事件
    },
    handleUserSelectRow(rows) {

      // 用户表格多选事件
    },
    changeUserPage(value) {
      this.userPage = value;
      this.searchUser();
    },
    handleUserPageSize(value) {
      this.userPagesize = value;
      this.searchUser();
    }
  }
};
</script>

<style scoped>
.system-title {
  font-size: 16px;
  margin: 15px 0 10px 0;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 5px;
}

.group-title {
  font-size: 14px;
  margin: 12px 0 8px 10px;
  color: #444;
  font-weight: 500;
}

.module-title {
  font-size: 14px;
  margin: 8px 0 5px 20px;
  color: #555;
}

.checkbox-row {
  display: flex;
  flex-wrap: wrap;
  margin-left: 30px;
}

.select-all-checkbox {
  font-weight: bold;
  margin-right: 15px;
  min-width: 80px;
}

.page {
  overflow: hidden;
  height: 95%;
}

.page-left {
  width: 20%;
  height: 100%;
  background-color: #ffffff;
  float: left;
  border-radius: 15px;
  padding: 10px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.page-left-top {
  width: 100%;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.page-data-bodys {
  width: 100%;
  height: 100%;
  position: relative;
  padding-bottom: 120px;
  overflow-y: auto;
}

.page-data-bodys ul {
  list-style-type: none;
  padding-left: 0;
}

.page-data-bodys li {
  margin: 5px 0;
  padding: 0;
  border-radius: 4px;
  transition: background-color 0.3s ease;
  font-size: 14px;
}

.page-data-bodys li.node-selected .node-title {
  font-weight: bold;
}

.page-data-bodys .node-container {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.page-data-bodys .node-title {
  flex-grow: 1;
  float: left;
  cursor: pointer;
  display: inline-block;
  padding: 2px 5px;
}

.page-data-bodys .node-actions {
  float: right;
}

.page-data-bodys .action-icon {
  cursor: pointer;
  margin-left: 10px;
  font-size: 16px;
  color: #666;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.page-data-bodys .node-actions .action-icon:last-child {
  margin-right: 10px;
}

.page-right {
  margin-left: 1%;
  width: 78%;
  height: 100%;
  float: left;
}

.modal-body {
  /* padding: 20px; */
  height: auto;
}

.modal-body-right-line {
  margin-bottom: 10px;
}

.modal-filter {
  display: flex;
  align-items: center;
}

.modal-filter label {
  margin-right: 10px;
  font-size: 14px;
  text-align: right;
  width: 180px;
}

.modal-filter Input {
  flex-grow: 1;
}

:deep(.ivu-tabs-nav .ivu-tabs-tab:hover) {
  color: var(--modal-header-bg-color);
}

.tabs {
  padding: 20px;
  width: 100%;
  height: 100%;
}

.permission-table {
  width: 100%;
  border-collapse: collapse;
}

.permission-table th,
.permission-table td {
  border: 1px solid #ccc;
  padding: 8px;
  text-align: left;
}

.all-select {
  margin-right: 5px;
}

.modal-body-Left {
  float: left;
  height: 100%;
  overflow-y: auto;
  position: relative;
}

.modal-body-Left-item {
  border-radius: 8px;
}

.module-title {
  font-size: 14px;
  margin-bottom: 10px;
  color: #333;
}

.module-content {
  padding-left: 20px;
}

.sub-module-title {
  margin-bottom: 5px;
  font-size: 14px;
  color: #555;
  display: flex;
  align-items: center;
}

.select-all-checkbox {
  margin-right: 5px;
}

.module-content-item {
  margin-bottom: 15px;
}

.checkbox-row {
  display: flex;
  align-items: center;
}

.ivu-checkbox-wrapper {
  font-size: 14px !important;
}

.no-data-text {
  font-size: 14px;
  color: #999;
  text-align: center;
  margin-top: 20px;
  width: 100%;
  text-align: center;
  display: inline;
}

.save-button-container {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}
.ivu-tabs{
  overflow: auto;
}
</style>