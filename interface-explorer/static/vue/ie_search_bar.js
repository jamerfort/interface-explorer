(function(){
let name = 'IeSearchBar';
let template = `
  <div class="search-bar">
    <button
      v-if="query_parts.length > 0"
      class="query-part remove-all"
      title="Remove All"
      
      @click="query_parts.splice(0, query_parts.length); submitQuery()"
    ><img src="static/icons/cancel.svg"></button>
    <button
      v-for="q, idx in query_parts"
      class="query-part"
      title="Remove"
      
      @click="query_parts.splice(idx, 1); submitQuery()"
    >{{q}}</button>
    <input
      v-model="query"
      autofocus tab-index="1"
      type="text"
      placeholder="Search..."

      @keyup.enter="submitQuery()"
    />
  </div>
`;


class Query {
  constructor(query_parts) {
    this.isEmpty = true;
    this.parts = query_parts;

    this.match_setting_fn = function(name, value) {
      return true;
    };

    // No query, leave match_setting_fn as is, so always match
    if (this.parts.length == 0) {
      return;
    }

    this.isEmpty = false;

    this.part_fns = this.parts
      .map(part => part.trim())
      .map(part => {

        // Does it match regexp pattern? /query/
        let matches = part.match(/^\/(.*)\/([a-z]*)$/);
        if (matches) {
          let [_, q, flags] = matches;
          let regex = new RegExp(q, flags);

          return function(name, value){
            return (
              regex.test(name) ||
              regex.test(value) ||
              regex.test(name+'='+value)
            );
          };
        }

        // Does it match: SettingName op args
        // TODO: Add "exactly" and change to ignore case
        matches = part.match(/^([^\s]+)\s*(=|==|!=|>|>=|<|<=|~|!~| starts ?with | starts | ends ?with | ends | like | includes | contains )\s*(.*)$/, 'i');
        if (matches) {
          let [_, setting, op, args] = matches;
          setting = setting.trim().toLowerCase();
          op = op.trim();
          args = args.trim();

          if (op == '=' ||
              op == '==') { return (name, value) => name.toLowerCase() == setting && value == args; }
          if (op == '!=') { return (name, value) => name.toLowerCase() == setting && value != args; }
          if (op == '>')  { return (name, value) => name.toLowerCase() == setting && +value > +args; }
          if (op == '>=') { return (name, value) => name.toLowerCase() == setting && +value >= +args; }
          if (op == '<=') { return (name, value) => name.toLowerCase() == setting && +value <= +args; }
          if (op == '<')  { return (name, value) => name.toLowerCase() == setting && +value < +args; }

          if (op == '~' || op == '!~')  {
            let regex = new RegExp(args);

            if (op == '~')  { return (name, value) => name.toLowerCase() == setting && regex.test(value); }
            if (op == '!~') { return (name, value) => name.toLowerCase() == setting && !regex.test(value); }
          }

          if (op == 'like' || op == 'includes' || op == 'contains') {
            return (name, value) => name.toLowerCase() == setting && value.includes(args);
          }

          if (op == 'starts with' || op == 'starts'      || op == 'startswith') {
            return (name, value) => name.toLowerCase() == setting && value.startsWith(args);
          }

          if (op == 'ends with' || op == 'ends'      || op == 'endswith') {
            return (name, value) => name.toLowerCase() == setting && value.endsWith(args);
          }
        }

        // String match
        let lpart = part.toLowerCase();
        return function(name, value) {
          name = (''+name||'').toLowerCase().trim();
          value = (''+value||'').toLowerCase().trim();

          return name.includes(lpart) || value.includes(lpart);
        };

      }); // part_fns

  }

  matches(_interface){
    // If no search query, return an empty array.
    // This will cause a match, but not add columns.
    if (this.isEmpty) {
      return [];
    }

    let settings = Object.keys(_interface)
      .filter(k => !k.startsWith('_'))
      .map(k => ({name: k, value: _interface[k]}))
      .flatMap(setting => {
        if (Array.isArray(setting.value)) {
          return setting.value.map(val => ({name: setting.name, value: val}));
        }

        return [setting];
      });

    let part_matches = this.part_fns.map(fn => settings.filter( setting => {
      return fn(setting.name, setting.value);
    })); // part_matches

    if (part_matches.every(matches => matches.length)) {
      return part_matches.flatMap(m => m);
    }

    return null;
  }
}

window.COMPONENTS.push({
  name: name,
  template: template,

  props: [
    'interfaces',
  ],

  emits: [
    'query',
  ],

  data(){
    return {
      query: '',
      query_parts: [],
    };
  },

  computed: {
    query_compiled(){
      return new Query(this.query_parts || []);
    },
  },

  methods: {
    submitQuery() {
      let part = this.query.trim();
      if (part != '') {
        this.query_parts.push(part);
      }

      this.query = '';

      this.$nextTick(() => {
        this.$emit('query', this.query_compiled);
      });
    },
  },
});

})();
