<template>
  <div id="page">
    <div class="login-container">
      <!-- 左侧信息区 -->
      <div class="info-panel">
        <div class="panel-content">
          <img src="../img/Logins.jpg" alt="企业Logo" class="panel-logo">
          <h2 class="panel-title">SCADA数据采集与监视控制系统</h2>
          <p class="panel-desc">
            集成生产计划、执行与监控的一体化解决方案，
            助力企业实现智能制造转型升级。
          </p>
          
          <div class="stats-row">
            <div class="stat-item">
              <div class="stat-value">24×7</div>
              <div class="stat-label">不间断监控</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">99.9%</div>
              <div class="stat-label">系统可用性</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">1000+</div>
              <div class="stat-label">企业用户</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 右侧登录区 -->
      <div class="login-panel">
        <div class="login-card">
          <h3 class="login-title">账号登录</h3>
          
          <div class="login-form">
            <div class="form-group">
              <Input type="text" placeholder="用户名" v-model="account" class="standard-input">
                <template #prepend>
                  <Icon type="ios-person" style="font-size: 18px;"></Icon>
                </template>
              </Input>
            </div>
            
            <div class="form-group">
              <Input type="password" placeholder="请输入密码" v-model="password" class="standard-input">
                <template #prepend>
                  <Icon type="md-lock" style="font-size: 18px;"></Icon>
                </template>
              </Input>
            </div>
            
            <div class="form-options">
              <Checkbox v-model="remember">记住密码</Checkbox>
              <a href="#" class="forgot-link">忘记密码？</a>
            </div>
            
            <Button type="primary" @click="Login" class="submit-button">登录系统</Button>
          </div>
          
          <div class="login-footer">
            <p>版本: v2.0.1 | 上次更新: 2025-09-09</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      account: "",
      password: "",
      remember: false
    };
  },
  methods: {
    async Login() {
      this.$clearAllCache();
      this.$Spin.show();

      var params = {
        account: this.account,
        password: this.password,
      };

      try {
        const response = await this.$axios.get("api/User/Login", { params });

        if (response.data.ret === 1) {
          const backendRoutes = response.data.data.data;
          
          this.$setCache("router", backendRoutes, 0);
          this.$setCache("token", response.data.data.token, 0);
          this.$setCache("imgurl", response.data.data.imgurl, 0);
          this.$setCache("username", response.data.data.username, 0);
          this.$setCache("userid", response.data.data.userid, 0);
          
          // 完善记住密码功能：同时保存用户名和密码
          if (this.remember) {
            // 设置缓存，有效期7天（单位：分钟）
            const expiry = 7 * 24 * 60;
            this.$setCache("rememberedAccount", this.account, expiry);
            this.$setCache("rememberedPassword", this.password, expiry);
          } else {
            // 清除缓存
            this.$removeCache("rememberedAccount");
            this.$removeCache("rememberedPassword");
          }
          
          const formattedTime = new Date()
            .toLocaleString("sv-SE")
            .replace(" ", " ")
            .replace("T", " ");
          this.$setCache("LoginTime", formattedTime, 0);
          
          const greeting = ((h) => 
            h < 6 ? "凌晨好" : h < 12 ? "早上好" : h < 18 ? "中午好" : "晚上好")(new Date().getHours());
          this.$setCache("greeting", greeting, 30);

          for (const route of backendRoutes) {
            try {
              const component = await import(`/src/views${route.component}.vue`);
              const childrenComponents = [];
              
              if (route.children && route.children.length > 0) {
                for (const child of route.children) {
                  if (!child.component) continue;
                  try {
                    const childComponent = await import(`/src/views${child.component}.vue`);
                    childrenComponents.push({
                      path: child.path,
                      component: childComponent.default,
                      name: child.name,
                      meta: { keepAlive: true, title: child.title }
                    });
                  } catch (error) {
                    console.error(`无法加载子组件: /src/views${child.component}.vue`, error);
                  }
                }
              }

              this.$router.addRoute({
                path: route.path,
                title: route.title,
                component: component.default,
                children: childrenComponents,
              });
            } catch (error) {
              console.error(`无法加载组件: /src/views${route.component}.vue`, error);
            }
          }
          this.$router.push({ path: "/Home" });
        }
      } catch (error) {
        console.error("登录请求出错:", error);
      } finally {
        this.$Spin.hide();
      }
    }
  },
  mounted() {
    // 页面加载时恢复记住的账号密码
    const rememberedAccount = this.$getCache("rememberedAccount");
    const rememberedPassword = this.$getCache("rememberedPassword");
    
    if (rememberedAccount && rememberedPassword) {
      this.account = rememberedAccount;
      this.password = rememberedPassword;
      this.remember = true;
    }
  }
};
</script>

<style scoped lang="less">
#page {
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: #f5f5f5;
}

.login-container {
  display: grid;
  grid-template-columns: 1fr 420px;
  width: 100%;
  height: 100%;
}

// 左侧信息面板
.info-panel {
  background-color: #181818;
  color: white;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;

  .panel-content {
    max-width: 500px;
    width: 100%;
  }

  .panel-logo {
    width: 120px;
    height: 120px;
    border-radius: 8px;
    margin-bottom: 40px;
    border: 2px solid rgba(255,255,255,0.1);
  }

  .panel-title {
    font-size: 32px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #ffffff;
  }

  .panel-desc {
    font-size: 16px;
    color: rgba(255,255,255,0.7);
    line-height: 1.6;
    margin-bottom: 50px;
  }

  .stats-row {
    display: flex;
    gap: 20px;

    .stat-item {
      flex: 1;
      background-color: rgba(255,255,255,0.08);
      padding: 20px 15px;
      border-radius: 6px;
      text-align: center;

      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #ffffff;
        margin-bottom: 5px;
      }

      .stat-label {
        font-size: 14px;
        color: rgba(255,255,255,0.6);
      }
    }
  }
}

// 右侧登录面板
.login-panel {
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;

  .login-card {
    width: 100%;
    max-width: 320px;
  }

  .login-title {
    color: #181818;
    font-size: 24px;
    font-weight: 600;
    margin: 0 0 30px 0;
    text-align: center;
  }

  .login-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .form-group {
    width: 100%;
  }

  // 标准化输入框样式
  .standard-input {
    border-radius: 6px;
    border: 1px solid #e5e6eb;

    &:focus {
      border-color: #ff7d00 !important;
      box-shadow: 0 0 0 2px rgba(255, 125, 0, 0.2) !important;
    }

    input {
      font-size: 15px;
      
      &::placeholder {
        color: #c9cdd4 !important;
      }
    }
  }

  .form-options {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    margin-top: 5px;

    .forgot-link {
      color: #ff7d00;
      text-decoration: none;

      &:hover {
        color: #ff9a33;
        text-decoration: underline;
      }
    }
  }

  // 登录按钮
  .submit-button {
    width: 100%;
    font-size: 16px;
  }

  .login-footer {
    text-align: center;
    margin-top: 30px;
    font-size: 12px;
    color: #868c98;
  }
}
</style>
