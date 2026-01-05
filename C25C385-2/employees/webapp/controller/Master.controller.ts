import ComboBox from "sap/m/ComboBox";
import Input from "sap/m/Input";
import Table from "sap/m/Table";
import { FilterBar$ClearEvent, FilterBar$SearchEvent } from "sap/ui/comp/filterbar/FilterBar";
import Control from "sap/ui/core/Control";
import baseController from "./baseController";
import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import ListBinding from "sap/ui/model/ListBinding";
import Event from "sap/ui/base/Event";
import ObjectListItem from "sap/m/ObjectListItem";
import Context from "sap/ui/model/Context";
import JSONModel from "sap/ui/model/json/JSONModel";

/**
 * @namespace com.logaligroup.employees.controller
 */
export default class Main extends baseController {  

    /*eslint-disable @typescript-eslint/no-empty-function*/
    public onInit(): void {

    }
    public onFilterSearchPress (event: FilterBar$SearchEvent) : void {
        const array = event.getParameter("selectionSet") as Control[];
        const input = array[0] as Input;
        const combobox = array[1] as ComboBox;
        const sEmployee = input.getValue();
        const sCountry = combobox.getSelectedKey();
        let filters = [];

        if (sEmployee) {
            filters.push(
                new Filter ({
                    filters:[
                        new Filter("EmployeeID",FilterOperator.EQ,sEmployee),
                        new Filter({
                            filters:[
                                new Filter("FirstName","Contains",sEmployee),
                                new Filter("LastName",FilterOperator.Contains, sEmployee)
                            ],
                            and:false
                        })
                    ],
                    and: false
                })
            )

            
        }

         if (sCountry) {
            filters.push(new Filter ("Country","EQ",sCountry));

         }

         const table = this.byId("table") as Table;
         const binding = table.getBinding("items") as ListBinding;
         binding.filter(filters);

        }
        
        public onClearPress (event: FilterBar$ClearEvent) : void{
            const array = event.getParameter("selectionSet") as Control[];
            const input = array[0] as Input;
            const combobox = array[1] as ComboBox;
            input.setValue("");
            combobox.setSelectedKey("");
            this.onFilterSearchPress(event);
        }
        public onNavToDetails (event : Event) : void {
            let item = event.getSource() as ObjectListItem;
            let bindingContext = item.getBindingContext("northwind") as Context;
            let Id = bindingContext.getProperty("EmployeeID");

            const model = this.getModel("view") as JSONModel;
            model.setProperty("/layout","TwoColumnsMidExpanded")
             
            const router = this.getRouter();
            router.navTo("RouteDetails",{
                    ID: Id });
            }

            

        
    }
    
