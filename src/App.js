import React, { useState, useCallback } from 'react';
import { Plus, Trash2, Copy, Download, Upload, ChevronDown, ChevronRight } from 'lucide-react';

const ZodSchemaBuilder = () => {
  const [fields, setFields] = useState([
    { 
      id: 1, 
      name: 'swati', 
      type: 'object', 
      required: true, 
      nullable: false, 
      validations: {},
      objectFields: [
        { id: 11, name: 'heyyy', type: 'number', required: true, nullable: false, validations: {} }
      ],
      expanded: true
    }
  ]);
  const [schemaName, setSchemaName] = useState('MySchema');
  const [activeTab, setActiveTab] = useState('JSON');
  const [jsonSchema, setJsonSchema] = useState('');

  const fieldTypes = [
    { value: 'string', label: 'string' },
    { value: 'number', label: 'number' },
    { value: 'boolean', label: 'boolean' },
    { value: 'date', label: 'date' },
    { value: 'array', label: 'array' },
    { value: 'object', label: 'object' },
    { value: 'enum', label: 'enum' },
    { value: 'union', label: 'union' },
    { value: 'literal', label: 'literal' }
  ];

  const addField = () => {
    const newField = {
      id: Date.now(),
      name: '',
      type: 'string',
      required: true,
      nullable: false,
      validations: {},
      objectFields: [],
      expanded: false
    };
    setFields([...fields, newField]);
  };

  const addObjectField = (parentId) => {
    const newObjectField = {
      id: Date.now(),
      name: '',
      type: 'string',
      required: true,
      nullable: false,
      validations: {}
    };
    
    setFields(fields.map(field => 
      field.id === parentId 
        ? { 
            ...field, 
            objectFields: [...(field.objectFields || []), newObjectField],
            expanded: true
          }
        : field
    ));
  };

  const removeField = (id) => {
    setFields(fields.filter(field => field.id !== id));
  };

  const removeObjectField = (parentId, objectFieldId) => {
    setFields(fields.map(field => 
      field.id === parentId 
        ? { 
            ...field, 
            objectFields: field.objectFields.filter(objField => objField.id !== objectFieldId)
          }
        : field
    ));
  };

  const updateField = (id, updates) => {
    setFields(fields.map(field => 
      field.id === id ? { ...field, ...updates } : field
    ));
  };

  const updateObjectField = (parentId, objectFieldId, updates) => {
    setFields(fields.map(field => 
      field.id === parentId 
        ? { 
            ...field, 
            objectFields: field.objectFields.map(objField => 
              objField.id === objectFieldId ? { ...objField, ...updates } : objField
            )
          }
        : field
    ));
  };

  const updateValidation = (id, validationType, value) => {
    setFields(fields.map(field => 
      field.id === id 
        ? { 
            ...field, 
            validations: { 
              ...field.validations, 
              [validationType]: value === '' ? undefined : value 
            } 
          }
        : field
    ));
  };

  const updateObjectFieldValidation = (parentId, objectFieldId, validationType, value) => {
    setFields(fields.map(field => 
      field.id === parentId 
        ? { 
            ...field, 
            objectFields: field.objectFields.map(objField => 
              objField.id === objectFieldId 
                ? { 
                    ...objField, 
                    validations: { 
                      ...objField.validations, 
                      [validationType]: value === '' ? undefined : value 
                    } 
                  }
                : objField
            )
          }
        : field
    ));
  };

  const toggleFieldExpansion = (id) => {
    setFields(fields.map(field => 
      field.id === id ? { ...field, expanded: !field.expanded } : field
    ));
  };

  const generateJsonSchema = () => {
    if (fields.length === 0) return JSON.stringify({}, null, 2);

    const generateFieldJson = (field) => {
      const fieldSchema = {
        type: field.type === 'date' ? 'string' : field.type,
        required: field.required,
        validations: {}
      };

      // Add validations
      Object.entries(field.validations).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== false) {
          fieldSchema.validations[key] = value;
        }
      });

      // Clean up empty validations
      if (Object.keys(fieldSchema.validations).length === 0) {
        delete fieldSchema.validations;
      }

      // Add object properties if it's an object type
      if (field.type === 'object' && field.objectFields && field.objectFields.length > 0) {
        fieldSchema.properties = {};
        field.objectFields.forEach(objField => {
          fieldSchema.properties[objField.name || 'fieldName'] = generateFieldJson(objField);
        });
      }

      return fieldSchema;
    };

    const properties = {};
    fields.forEach(field => {
      properties[field.name || 'fieldName'] = generateFieldJson(field);
    });

    return JSON.stringify({
      type: "object",
      properties
    }, null, 2);
  };

  const generateZodSchema = () => {
    if (fields.length === 0) return '';

    const generateFieldSchema = (field, depth = 0) => {
      let schema = '';
      
      switch (field.type) {
        case 'string':
          schema = 'z.string()';
          if (field.validations.min) schema += `.min(${field.validations.min})`;
          if (field.validations.max) schema += `.max(${field.validations.max})`;
          if (field.validations.email) schema += '.email()';
          if (field.validations.url) schema += '.url()';
          if (field.validations.uuid) schema += '.uuid()';
          if (field.validations.regex) schema += `.regex(/${field.validations.regex}/)`;
          break;
        case 'number':
          schema = 'z.number()';
          if (field.validations.min !== undefined) schema += `.min(${field.validations.min})`;
          if (field.validations.max !== undefined) schema += `.max(${field.validations.max})`;
          if (field.validations.int) schema += '.int()';
          if (field.validations.positive) schema += '.positive()';
          if (field.validations.negative) schema += '.negative()';
          if (field.validations.multipleOf) schema += `.multipleOf(${field.validations.multipleOf})`;
          break;
        case 'boolean':
          schema = 'z.boolean()';
          break;
        case 'date':
          schema = 'z.date()';
          break;
        case 'array':
          const elementType = field.validations.elementType || 'string';
          schema = `z.array(z.${elementType}())`;
          if (field.validations.minLength) schema += `.min(${field.validations.minLength})`;
          if (field.validations.maxLength) schema += `.max(${field.validations.maxLength})`;
          break;
        case 'object':
          if (field.objectFields && field.objectFields.length > 0) {
            const indent = '  '.repeat(depth + 1);
            const objectFieldSchemas = field.objectFields.map(objField => 
              `${indent}  ${objField.name || 'fieldName'}: ${generateFieldSchema(objField, depth + 1)}`
            ).join(',\n');
            schema = `z.object({\n${objectFieldSchemas}\n${indent}})`;
          } else {
            schema = 'z.object({})';
          }
          break;
        case 'enum':
          const enumValues = field.validations.values || '';
          const values = enumValues.split(',').map(v => v.trim()).filter(v => v);
          schema = values.length > 0 
            ? `z.enum([${values.map(v => `"${v}"`).join(', ')}])`
            : 'z.enum(["value1", "value2"])';
          break;
        case 'literal':
          const literalValue = field.validations.value || 'value';
          schema = `z.literal("${literalValue}")`;
          break;
        case 'union':
          const unionTypes = field.validations.types || 'string,number';
          const types = unionTypes.split(',').map(t => t.trim()).filter(t => t);
          schema = types.length > 0 
            ? `z.union([${types.map(t => `z.${t}()`).join(', ')}])`
            : 'z.union([z.string(), z.number()])';
          break;
        default:
          schema = 'z.string()';
      }

      if (field.nullable) {
        schema += '.nullable()';
      }

      if (!field.required) {
        schema += '.optional()';
      }

      return schema;
    };

    const fieldSchemas = fields.map(field => 
      `  ${field.name || 'fieldName'}: ${generateFieldSchema(field)}`
    ).join(',\n');

    return `import { z } from 'zod';

const ${schemaName} = z.object({
${fieldSchemas}
});

export type ${schemaName}Type = z.infer<typeof ${schemaName}>;
export default ${schemaName};`;
  };

  const copyToClipboard = async () => {
    try {
      const content = activeTab === 'JSON' ? generateJsonSchema() : generateZodSchema();
      await navigator.clipboard.writeText(content);
      alert('Schema copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const getValidationTags = (field) => {
    const tags = [];
    const validations = field.validations || {};
    
    Object.entries(validations).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== false) {
        tags.push({ label: key, color: 'bg-blue-500 text-white' });
      }
    });
    
    return tags;
  };

  const getAvailableValidations = (type) => {
    switch (type) {
      case 'string':
        return ['min', 'max', 'length', 'email', 'url', 'uuid', 'regex'];
      case 'number':
        return ['min', 'max', 'int', 'positive', 'negative', 'multipleOf'];
      case 'array':
        return ['min', 'max'];
      default:
        return [];
    }
  };

  const ValidationInputs = ({ field, isObjectField = false, parentId = null }) => {
    const { type, validations } = field;

    if (type === 'string') {
      return (
        <div className="space-y-2 mt-2">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="0"
              value={validations.min || ''}
              onChange={(e) => 
                isObjectField 
                  ? updateObjectFieldValidation(parentId, field.id, 'min', parseInt(e.target.value) || 0)
                  : updateValidation(field.id, 'min', parseInt(e.target.value) || 0)
              }
              className="w-16 px-2 py-1 border rounded text-sm"
            />
            <span className="text-sm text-gray-600 flex items-center">min:</span>
            <input
              type="number"
              placeholder="0"
              value={validations.max || ''}
              onChange={(e) => 
                isObjectField 
                  ? updateObjectFieldValidation(parentId, field.id, 'max', parseInt(e.target.value) || 0)
                  : updateValidation(field.id, 'max', parseInt(e.target.value) || 0)
              }
              className="w-16 px-2 py-1 border rounded text-sm"
            />
            <span className="text-sm text-gray-600 flex items-center">max:</span>
          </div>
        </div>
      );
    }

    if (type === 'number') {
      return (
        <div className="space-y-2 mt-2">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="0"
              value={validations.min || ''}
              onChange={(e) => 
                isObjectField 
                  ? updateObjectFieldValidation(parentId, field.id, 'min', parseFloat(e.target.value) || 0)
                  : updateValidation(field.id, 'min', parseFloat(e.target.value) || 0)
              }
              className="w-16 px-2 py-1 border rounded text-sm"
            />
            <span className="text-sm text-gray-600 flex items-center">min:</span>
            <input
              type="number"
              placeholder="0"
              value={validations.max || ''}
              onChange={(e) => 
                isObjectField 
                  ? updateObjectFieldValidation(parentId, field.id, 'max', parseFloat(e.target.value) || 0)
                  : updateValidation(field.id, 'max', parseFloat(e.target.value) || 0)
              }
              className="w-16 px-2 py-1 border rounded text-sm"
            />
            <span className="text-sm text-gray-600 flex items-center">max:</span>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderValidationTags = (field, isObjectField = false, parentId = null) => {
    const availableValidations = getAvailableValidations(field.type);
    const activeTags = getValidationTags(field);

    return (
      <div className="flex flex-wrap gap-1 mb-2">
        {activeTags.map((tag, index) => (
          <span key={index} className={`px-2 py-1 text-xs rounded ${tag.color}`}>
            {tag.label}
          </span>
        ))}
        {availableValidations.map(validation => {
          const isActive = field.validations[validation] !== undefined && field.validations[validation] !== false;
          if (isActive) return null;
          
          return (
            <button
              key={validation}
              onClick={() => {
                const defaultValue = ['email', 'url', 'uuid', 'int', 'positive', 'negative'].includes(validation) ? true : 0;
                if (isObjectField) {
                  updateObjectFieldValidation(parentId, field.id, validation, defaultValue);
                } else {
                  updateValidation(field.id, validation, defaultValue);
                }
              }}
              className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              + {validation}
            </button>
          );
        })}
      </div>
    );
  };

  const renderObjectField = (objField, parentId) => (
    <div key={objField.id} className="p-3 bg-gray-100 rounded border ml-4">
      <div className="flex items-center gap-3 mb-3">
        <input
          type="text"
          placeholder="Field name"
          value={objField.name}
          onChange={(e) => updateObjectField(parentId, objField.id, { name: e.target.value })}
          className="flex-1 px-2 py-1 border rounded text-sm"
        />
        {objField.required && (
          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
            Required
          </span>
        )}
        <select
          value={objField.type}
          onChange={(e) => updateObjectField(parentId, objField.id, { type: e.target.value, validations: {} })}
          className="px-2 py-1 border rounded text-sm"
        >
          {fieldTypes.filter(type => type.value !== 'object').map(type => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => removeObjectField(parentId, objField.id)}
          className="p-1 text-red-600 hover:bg-red-100 rounded"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      <div className="flex items-center gap-4 mb-2">
        <label className="flex items-center text-sm">
          <input
            type="checkbox"
            checked={objField.required}
            onChange={(e) => updateObjectField(parentId, objField.id, { required: e.target.checked })}
            className="mr-2"
          />
          Required
        </label>
        <label className="flex items-center text-sm">
          <input
            type="checkbox"
            checked={objField.nullable}
            onChange={(e) => updateObjectField(parentId, objField.id, { nullable: e.target.checked })}
            className="mr-2"
          />
          Nullable
        </label>
      </div>

      {renderValidationTags(objField, true, parentId)}
      <ValidationInputs field={objField} isObjectField={true} parentId={parentId} />
    </div>
  );

  // Update JSON schema when fields change
  React.useEffect(() => {
    setJsonSchema(generateJsonSchema());
  }, [fields]);

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Zod Schema Builder</h1>
        <p className="text-gray-600">
          Build type-safe Zod schemas with visual field configuration, validation rules, nested objects/arrays, schema testing, and automatic name sanitization. Export as Zod or JSON format.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel - Build Your Schema */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Build Your Schema</h2>
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-gray-50">
                <Download className="w-4 h-4" />
                Export
              </button>
              <button className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-gray-50">
                <Upload className="w-4 h-4" />
                Import
              </button>
            </div>
          </div>

          {/* Fields */}
          <div className="space-y-4 mb-6">
            {fields.map((field) => (
              <div key={field.id} className="border rounded-lg">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    {field.type === 'object' && (
                      <button
                        onClick={() => toggleFieldExpansion(field.id)}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        {field.expanded ? 
                          <ChevronDown className="w-4 h-4" /> : 
                          <ChevronRight className="w-4 h-4" />
                        }
                      </button>
                    )}
                    <input
                      type="text"
                      placeholder="Field name"
                      value={field.name}
                      onChange={(e) => updateField(field.id, { name: e.target.value })}
                      className="flex-1 px-3 py-2 border rounded"
                    />
                    {field.required && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                        Required
                      </span>
                    )}
                    <select
                      value={field.type}
                      onChange={(e) => updateField(field.id, { type: e.target.value, validations: {}, objectFields: [] })}
                      className="px-3 py-2 border rounded"
                    >
                      {fieldTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => removeField(field.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mb-3">
                    <label className="flex items-center text-sm">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(field.id, { required: e.target.checked })}
                        className="mr-2"
                      />
                      Required
                    </label>
                    <label className="flex items-center text-sm">
                      <input
                        type="checkbox"
                        checked={field.nullable}
                        onChange={(e) => updateField(field.id, { nullable: e.target.checked })}
                        className="mr-2"
                      />
                      Nullable
                    </label>
                  </div>

                  {field.type !== 'object' && renderValidationTags(field)}
                  {field.type !== 'object' && <ValidationInputs field={field} />}

                  {/* Object Fields Section */}
                  {field.type === 'object' && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-700">Object Fields:</h4>
                      </div>
                      
                      {field.expanded && (
                        <>
                          <div className="space-y-3 mb-3">
                            {field.objectFields && field.objectFields.map(objField => 
                              renderObjectField(objField, field.id)
                            )}
                          </div>
                          <button
                            onClick={() => addObjectField(field.id)}
                            className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            Add Object Field
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={addField}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Field
          </button>
        </div>

        {/* Right Panel - Generated Schema */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Generated Schema</h2>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Copy className="w-4 h-4" />
              Copy
            </button>
          </div>

          {/* Tab Buttons */}
          <div className="flex mb-4">
            <button
              onClick={() => setActiveTab('Zod')}
              className={`px-4 py-2 rounded-l-lg border ${
                activeTab === 'Zod' 
                  ? 'bg-gray-100 border-gray-300' 
                  : 'bg-white border-gray-300 hover:bg-gray-50'
              }`}
            >
              Zod
            </button>
            <button
              onClick={() => setActiveTab('JSON')}
              className={`px-4 py-2 rounded-r-lg border-t border-r border-b ${
                activeTab === 'JSON' 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : 'bg-white border-gray-300 hover:bg-gray-50'
              }`}
            >
              JSON
            </button>
          </div>

          {/* Schema Content */}
          <div className="relative">
            {activeTab === 'JSON' ? (
              <textarea
                value={jsonSchema}
                onChange={(e) => setJsonSchema(e.target.value)}
                className="w-full h-96 p-4 font-mono text-sm border rounded-lg bg-gray-50 resize-none"
                placeholder="Generated JSON schema will appear here..."
              />
            ) : (
              <pre className="w-full h-96 p-4 font-mono text-sm border rounded-lg bg-gray-50 overflow-auto whitespace-pre-wrap">
                {generateZodSchema() || '// Add fields to generate schema'}
              </pre>
            )}
          </div>

          {/* Tips */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Tips:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Edit the JSON schema directly and click the save icon to update the visual builder</li>
              <li>• Field names are automatically sanitized (spaces → underscores, special chars removed)</li>
              <li>• All fields are required by default - uncheck "Required" to make them optional</li>
              <li>• Use "Nullable" to allow null values in addition to the field type</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZodSchemaBuilder;