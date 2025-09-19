import { z, type ZodTypeAny } from 'zod';

export type schemaType = "string" | "array" | "object"

export interface ToolSchema {
    type: schemaType
    required?: string[]
    properties: MyProperty
}

export interface BaseProperty {
    type: schemaType;
    description?: string;
}

export interface StringProperty extends BaseProperty {
    type: "string";
}

export interface ObjectProperty extends BaseProperty {
    type: "object";
    required?: string[]
    properties: Record<string, MyProperty>
}

interface ArrayProperty extends BaseProperty {
    type: "array";
    items: ToolSchema; // You can specify a more specific type for the array items
}

export type MyProperty = StringProperty | ObjectProperty | ArrayProperty;

export class SchemaBuilder {
    private properties: Record<string, z.ZodTypeAny> = {};
    /**
     *
     */
    constructor(private required?: string[]) {

    }

    isOptional(name: string) {
        return !this.required?.includes(name)
    }

    addProperty(name: string, prop: MyProperty) {
        let schema: ZodTypeAny = z.any()
        switch (prop.type) {
            case "string":
                schema = this.getString()
                break;
            case "array":
                schema = this.getArray(prop)
                break;
            case "object":
                schema = this.getObject(prop)
                break;
            default:
                break;
        }


        if (prop.description) {
            schema = schema.describe(prop.description)
        }
        if (this.isOptional(name)) {
            schema = z.optional(schema)
        }
        this.properties[name] = schema
        return this;
    }

    getString() {
        const schema = z.string();
        return schema;
    }

    getObject(prop: ObjectProperty) {
        const localBuilder = new SchemaBuilder(prop.required)
        Object.entries(prop).forEach(([key, value]) => {
            localBuilder.addProperty(key, value)
        })
        return z.object(localBuilder.build())
    }

    getArray(prop: ArrayProperty) {
        const localBuilder = new SchemaBuilder(prop.items.required)
        // Assuming it's always an object
        // False normally but not in this case
        const schema = z.array(localBuilder.getObject(prop.items.properties as ObjectProperty));
        return schema;
    }

    build() {
        // Need ZodRawShape
        return this.properties;
    }
}