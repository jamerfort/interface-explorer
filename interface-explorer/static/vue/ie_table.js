(function(){
let name = 'IeTable';
let template = `<table class="ie-table">
    <thead>
      <tr>
        <th v-for="(col, idx) in columns">
          <div>
            <span>{{col}}</span>
            <div class="btns reveal-hover">
              <button
                title="Remove Column"
                @click="$emit('rm-column-idx', idx)"
              >-</button>
            </div>
          </div>
        </th>

        <th v-for="(col, idx) in nonrepeat_search_columns" class="search-col">
          <div>
            <img src="static/icons/search.svg"/>
            <span>{{col}}</span>
            <button @click="$emit('add-column', col)">+</button>
          </div>
        </th>

        <th v-if="availableColumns?.length" class="add-col">
          <div class="mod-col-btns">
            <button title="Add Column" popovertarget="col-chooser">+</button>
            <button title="Reset Columns"
              @click="$emit('reset-columns')"
            >⟳</button>
          </div>
        </th>

      </tr>
    </thead>
    <tbody>
      <tr v-for="interface in interfaces">
        <td v-for="col in columns">
          <template v-if="Array.isArray(interface[col])">
            <div v-for="value in interface[col]" :title="value">{{value}}</div>
          </template>
          <div v-else :title="interface[col]">{{interface[col]}}</div>
        </td>
        <td v-for="col in nonrepeat_search_columns" class="search-result">
          <template v-if="Array.isArray(interface[col])">
            <div v-for="value in interface[col]" :title="value">{{value}}</div>
          </template>
          <div v-else :title="interface[col]">{{interface[col]}}</div>
        </td>
      </tr>
    </tbody>
  </table>

  <div popover id="col-chooser">
    <ie-column-select
      :columns="availableColumns"
      @selected="$emit('add-column', $event)"
    ></ie-column-select>
  </div>
`;

window.COMPONENTS.push({
  name: name,
  template: template,

  props: [
    'columns',
    'searchColumns',
    'interfaces',
    'availableColumns',
  ],

  emits: [
    'add-column',
    'rm-column-idx',
    'reset-columns',
  ],

  data(){
    return {
    };
  },

  computed: {
    sorted_interfaces(){
      return [...this.interfaces]
        .sort((a,b) => {
          if (a.Name < b.Name) { return -1; }
          if (a.Name > b.Name) { return 1; }
          return 0;
        });
    },

    nonrepeat_search_columns(){
      return this.searchColumns
        .filter(c => !this.columns.includes(c));
    },
  },

  methods: {
  },
});

})();
