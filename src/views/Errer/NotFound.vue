<template>
  <div>
    <div v-if="show404">
      <h1>404 Not Found</h1>

    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      show404: false,
      Tag:[]
    };
  },
  mounted() {
    this.show404 = true;


  }
};
</script>

<style scoped>
h1 {
  color: #333;
}

p {
  color: #666;
}

router-link {
  color: #007BFF;
  text-decoration: none;
  margin-right: 10px;
}

router-link:hover {
  text-decoration: underline;
}
</style>