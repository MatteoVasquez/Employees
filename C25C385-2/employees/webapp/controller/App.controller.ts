import JSONModel from "sap/ui/model/json/JSONModel";
import baseController from "./baseController";


/**
 * @namespace com.logaligroup.employees.controller
 */
export default class App extends baseController {

    /*eslint-disable @typescript-eslint/no-empty-function*/
    public onInit(): void {
        this.loadEmployees();
        this.loadCountries();
        this.loadView();

    }
    private loadEmployees (): void {
        const model = new JSONModel();
        model.loadData("../model/Employees.json");
        this.setModel(model, "employees");
    }

    private loadCountries (): void {
        const model = new JSONModel();
        model.loadData("../model/Countries.json");
        this.setModel(model, "countries");
    }

    private loadView () : void {
        const data = {
                layout : "OneColumn"
        };
        const model = new JSONModel(data);
        this.setModel(model,"view");


    }
}