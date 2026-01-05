import Component from "project2/Component";
import Controller from "sap/ui/core/mvc/Controller";
import View from "sap/ui/core/mvc/View";
import { Route$PatternMatchedEvent } from "sap/ui/core/routing/Route";
import History from "sap/ui/core/routing/History";
import ProductRating, { ProductRating$ChangeEvent } from "project2/control/ProductRating";
import ResourceModel from "sap/ui/model/resource/ResourceModel";
import ResourceBundle from "sap/base/i18n/ResourceBundle";
import MessageToast from "sap/m/MessageToast";
/**
 * @namespace project2.controller
 */

export default class Detail extends Controller {
  public onInit(): void | undefined {
    const router = (<Component>this.getOwnerComponent()).getRouter();
    router
      .getRoute("RouterDetails")
      ?.attachPatternMatched(this.onBindingContextRoute, this);
  }

  public onBindingContextRoute(event: Route$PatternMatchedEvent): void {

    (this.byId("ProductRating") as ProductRating).reset();

    let args = event.getParameter("arguments") as any;
    const path = window.decodeURIComponent(args.path);
    const view = this.getView() as View;

    view.bindElement({
      path: path,
      model: "northwind",
    });
  }

  public onNavToBack(): void {
    const history = History.getInstance();
    const previusHash = history.getPreviousHash();

    if (previusHash !== undefined) {
      window.history.go(-1);
    } else {
      const router = (<Component>this.getOwnerComponent()).getRouter();
      router.navTo("RouteMain");
    }
  }

  public onRatingChange (event:ProductRating$ChangeEvent) : void {
    const value = event.getParameter("value");
   let resourceBundle = (this.getView()?.getModel("i18n") as ResourceModel).getResourceBundle() as ResourceBundle;
   MessageToast.show(resourceBundle.getText("ratingConfirmation",[value]) || '');
  }
}
