import Component from "project2/Component";
import List from "sap/m/List";
import { SearchField$SearchEvent } from "sap/m/SearchField";
import Controller from "sap/ui/core/mvc/Controller";
import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import JSONModel from "sap/ui/model/json/JSONModel";
import ListBinding from "sap/ui/model/ListBinding";
import Event from "sap/ui/base/Event";
import ObjectListItem from "sap/m/ObjectListItem";

import Context from "sap/ui/model/Context";
/**
 * @namespace project2.controller
 */
export default class InvoicesList extends Controller {
  public onInit(): void {
    this.currencyModel();
  }

  private currencyModel(): void {
    let data = {
      usd: "USD",
    };
    const model = new JSONModel(data);
    this.getView()?.setModel(model, "currency");
  }

  public onSearchPress(event: SearchField$SearchEvent): void {
    const sQuery = event.getParameter("query");
    let aFilters = [];

    if (sQuery) {
      aFilters.push(
        new Filter({
          filters: [
            new Filter("ProductName", FilterOperator.Contains, sQuery),
            new Filter("ProductName", FilterOperator.Contains, sQuery),
            new Filter("{Status}", FilterOperator.Contains, sQuery),
          ],
          and: false,
        })
      );
    }
    const list = this.byId("list") as List;
    const binding = list.getBinding("items") as ListBinding;
    binding.filter(aFilters);
  }

  public onNavToDetail(event: Event): void {
    const item = event.getSource() as ObjectListItem;
    const bindingContext = item.getBindingContext("northwind") as Context;
    const path = bindingContext.getPath();
    console.log(path);
    console.log(window.encodeURIComponent(path));
    //console.log(bindingContext.getObject());   //obtiene el objeto
    //console.log(bindingContext.getPath());   //obtiene el uri di un oggetto in specifico
        //console.log(bindingContext.getProperty("ProductName"))   //obtiene el valor de un campo en specifico

        const router = (this.getOwnerComponent() as Component).getRouter();
        router.navTo("RouterDetails",{
        path: window.encodeURIComponent(path) });

        }
  
}
