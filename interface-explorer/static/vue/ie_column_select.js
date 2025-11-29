(function(){
let name = 'IeColumnSelect';
let template = `
  <div class="col-chooser">
    <h1>Add Column</h1>
    <input
      ref="query"
      v-model="query"
      autofocus tab-index="1"
      type="text"
      placeholder="Search..."
      :disabled="columns.length == 0"
    />
    <div v-if="filteredColumns.length == 0" class="no-cols">No columns to add.</div>
    <ul v-if="filteredColumns.length > 0">
      <li v-for="col in filteredColumns">
        <a href="#" @click.prevent="selectColumn(col)">{{col}}</a>
      </li>
    </ul>
  </div>
`;

window.COMPONENTS.push({
  name: name,
  template: template,

  props: [
    'columns',
  ],

  emits: [
    'selected',
  ],

  data(){
    return {
      query: '',
    };
  },

  computed: {
    filteredColumns(){
      let q = this.query.trim().toLowerCase();

      if (q == '') {
        return this.columns;
      }

      return this.columns
        .filter(col => col.toLowerCase().includes(q));
    },
  },

  methods: {
    selectColumn(col){
      this.$emit('selected', col);
      this.query = '';
      this.$refs.query.focus();
    },
  },
});

})();
