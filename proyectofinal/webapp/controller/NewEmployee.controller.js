sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",

    "sap/ui/core/Messaging",
    "sap/ui/model/SimpleType",
    "sap/ui/model/ValidateException",
    

    "sap/m/MessageToast",
    "sap/ui/core/Item",
    "sap/ui/model/Filter"
  ],
  function (
    Controller,
    History,
    MessageBox,
    JSONModel,
    Messaging,
    SimpleType,
    ValidateException,
    MessageToast,
    Item,
    Filter
  ) {
    "use strict";

    return Controller.extend("proyectofinal.controller.NewEmployee", {
      onInit: function () {
   var oView = this.getView();

    // Modello per la preview dei file
    var oFilesModel = new sap.ui.model.json.JSONModel({
        files: []
    });
    oView.setModel(oFilesModel, "newEmployeeFiles");


this._oWizardContentPage = this.byId("dynamicPage");
this.getView().setModel(this._filesModel, "filesModel");
this._oNavContainer = this.byId("navContainer");

        this.model = new JSONModel();
this.model.setData({
    nome: "",
    sSapid:this.generateSapId(),
    sEmployeeId:this.generateEmployeeId(),
    cognome: "",
    documento: "",
    partitaIva: "",
    date: "",
    employeeType: "",
    commentValue: "",
    inputStateNome: "Error",
    inputStateCognome: "Error",
    inputStateDocumento: "Error",
    inputStatePartitaIva: "Error",
    datePickerState: "Error",
    
});
this.getView().setModel(this.model);


      var oModel = {
  sliderValue: 24000,
  sliderMin: 12000,
  sliderMax: 80000,
  sliderLabel: "",
  employeeType: ""
};

this.getView().setModel(new sap.ui.model.json.JSONModel(oModel), "oOtherModel");

        // Riferimento al Wizard
        this._wizard = this.byId("NewEmployeeWizard");

       
      },

      onInterno: function () {
      
         var oWizard = this._wizard;
          var oCurrentStep = oWizard.getCurrentStep();
  var oM = this.getView().getModel("oOtherModel");
  var oBundle = this.getView().getModel("i18n").getResourceBundle();

  if (oCurrentStep !== this.byId("employeeDataStep").getId()) {
    oWizard.nextStep();
  }

  oM.setProperty("/sliderLabel", oBundle.getText("SalarioAnnuale"));
  oM.setProperty("/sliderMin", 12000);
  oM.setProperty("/sliderMax", 80000);
  oM.setProperty("/sliderValue", 24000);

  this.model.setProperty("/employeeType", "0");
},
onGerente: function () {
         
          
     var oWizard = this._wizard;
      var oCurrentStep = oWizard.getCurrentStep();

 var oM = this.getView().getModel("oOtherModel");
  var oBundle = this.getView().getModel("i18n").getResourceBundle();
  if (oCurrentStep !== this.byId("employeeDataStep").getId()) {
    oWizard.nextStep();
  }

  oM.setProperty("/sliderLabel", oBundle.getText("SalarioAnnuale"));
  oM.setProperty("/sliderMin", 50000);
  oM.setProperty("/sliderMax", 200000);
  oM.setProperty("/sliderValue", 70000);
 
  this.model.setProperty("/employeeType", "2");
},

onAutonomo: function () {
     
     var oWizard = this._wizard;
      var oCurrentStep = oWizard.getCurrentStep();
  var oM = this.getView().getModel("oOtherModel");
  var oBundle = this.getView().getModel("i18n").getResourceBundle();
  if (oCurrentStep !== this.byId("employeeDataStep").getId()) {
    oWizard.nextStep();
  }

  oM.setProperty("/sliderLabel", oBundle.getText("Preciodiario"));
  oM.setProperty("/sliderMin", 100);
  oM.setProperty("/sliderMax", 2000);
  oM.setProperty("/sliderValue", 400);
 
  this.model.setProperty("/employeeType", "1");
},
 

additionalInfoValidation: function () {
    var nome = this.byId("inputNome").getValue();
    var cognome = this.byId("inputCognome").getValue();
    var documento = this.byId("inputDocumento").getValue();
    var partitaIva = this.byId("inputPartitaIva").getValue();
    var date = this.byId("datePickerId").getDateValue();

    // Aggiorna stati Nome e Cognome
    this.model.setProperty("/inputStateNome", nome ? "None" : "Error");
    this.model.setProperty("/inputStateCognome", cognome ? "None" : "Error");

    // Controllo DNI spagnolo
    var regularExp = /^\d{8}[a-zA-Z]$/;
    var isDNIValid = false;
    if (documento && regularExp.test(documento)) {
        var number = parseInt(documento.substr(0, 8), 10);
        var letter = documento.substr(8, 1).toUpperCase();
        var letterList = "TRWAGMYFPDXBNJZSQVHLCKET";
        var correctLetter = letterList.charAt(number % 23);
        if (letter === correctLetter) {
            isDNIValid = true;
        }
    }

    // Aggiorna lo stato input Documento
    if (documento) {
        this.model.setProperty("/inputStateDocumento", isDNIValid ? "None" : "Error");
    } else {
        this.model.setProperty("/inputStateDocumento", "Error");
    }

    // Aggiorna altri input
    this.model.setProperty("/inputStatePartitaIva", partitaIva ? "None" : "Error");
    this.model.setProperty("/datePickerState", date ? "None" : "Error");

    // Validazione step wizard
    if (nome && cognome && (isDNIValid || partitaIva) && date) {
        this._wizard.validateStep(this.byId("employeeDataStep")); // Step completo
    } else {
        this._wizard.invalidateStep(this.byId("employeeDataStep")); // Step non completato
    }
},

    	wizardCompletedHandler: function () {

			this._oNavContainer.to(this.byId("wizardReviewPage"));
 
     
		},



backToWizardContent: function () {
			this._oNavContainer.backToPage(this._oWizardContentPage.getId());
		},

		editStepOne: function () {
			this._handleNavigationToStep(0);
		},

		editStepTwo: function () {
			this._handleNavigationToStep(1);
		},

		editStepThree: function () {
			this._handleNavigationToStep(2);
		},

		editStepFour: function () {
			this._handleNavigationToStep(3);
		},

		_handleNavigationToStep: function (iStepNumber) {
			var fnAfterNavigate = function () {
				this._wizard.goToStep(this._wizard.getSteps()[iStepNumber]);
				this._oNavContainer.detachAfterNavigate(fnAfterNavigate);
			}.bind(this);

			this._oNavContainer.attachAfterNavigate(fnAfterNavigate);
			this.backToWizardContent();
		},
    onCancelNewEmployee: function () { 
   
       
      var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
       MessageBox.confirm("¿Regresar al menú principal?", {
        title: "Conferma",
        onClose: function (oAction) {
          

            if (oAction === MessageBox.Action.OK ) {
              

                oRouter.navTo("RouteView1", { });
                location.reload();
                

            } 
            

        }
    });
      
    },

    generateEmployeeId: function (length = 4) {
            let id = '';
            for (let i = 0; i < length; i++) {
                id += Math.floor(Math.random() * 10); // cifra 0-9
            }
            return id;
    },
    

    generateSapId: function () {
            const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
            let randomPart = '';
            for (let i = 0; i < 8; i++) {
                randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return randomPart + "@gmail.com";
    },

handleWizardSubmit: function(oEvent) {
     var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            var oView = this.getView();
            var oData = oView.getModel().getData(); // Modello locale
            var oDataSalary = oView.getModel("oOtherModel")?.getData() || { sliderValue: 0 };
            var oOData = oView.getModel("Hola");   // OData reale
            var oFilesModel = oView.getModel("newEmployeeFiles");

            console.log("1️⃣ Dati utente da inviare:", oData);
            console.log("2️⃣ Valore slider salary:", oDataSalary.sliderValue);

            // Payload utente
            var oPayloadUser = {
                EmployeeId: oData.sEmployeeId,
                SapId: oData.sSapid,
                FirstName: oData.nome,
                LastName: oData.cognome,
                Dni: (oData.employeeType === "1") ? oData.partitaIva : oData.documento,
                Type: oData.employeeType,
                Comments: oData.commentValue,
                CreationDate: new Date()
            };

            console.log("3️⃣ Payload User pronto:", oPayloadUser);

            var that = this;
            oOData.create("/Users", oPayloadUser, {
                success: function(oResponseUser) {
                    
                   sap.m.MessageBox.show("Empleado creado. ID: " + oResponseUser.EmployeeId,
                     {
                    icon: sap.m.MessageBox.Icon.SUCCESS,
                    title: "Éxito",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function() {
                     oRouter.navTo("RouteView1", { });
                location.reload();
                    }
                }
                   )

                    // Payload Salary
                    var oPayloadSalary = {
                        EmployeeId: oData.sEmployeeId,
                        SapId: oData.sSapid,
                        Amount: parseFloat(oDataSalary.sliderValue).toFixed(2),
                        Waers: "EUR",
                        CreationDate: new Date()
                    };

                    oOData.create("/Salaries", oPayloadSalary, {
                        success: function() {
                            console.log("✅ Salary creato con successo:", oPayloadSalary);

                            // Upload dei file
                            var aFiles = oFilesModel.getProperty("/files") || [];
                            console.log("📂 File da caricare:", aFiles);

                            var oUploadSet = that.byId("uploadSet");
                            aFiles.forEach(function(file, index) {
                                console.log(`📄 File ${index}:`, file.fileName);

                                if (oUploadSet) {
                                    // Aggiungi header slug e token (se CSRF necessario)
                                    oUploadSet.getItems().forEach(function(oItem) {
                                        oItem.addHeaderField(new sap.ui.core.Item({
                                            key: "slug",
                                            text: oData.sSapid + ";" + oData.sEmployeeId + ";" + oItem.getFileName()
                                        }));
                                    });
                                }
                            });
                        },
                        error: function(err) {
                            console.error("❌ Errore Salary:", err);
                        }
                    });
                },
                error: function(oError) {
                    console.error("❌ Errore backend utente:", oError);
                }
            });
        },

        onBeforeUploadStarts: function(oEvent) {
            var oView = this.getView();
            var oData = oView.getModel().getData();
            var oItem = oEvent.getParameter("item");
            var oFile = oItem.getFileObject();
            var sToken = this.getOwnerComponent().getModel("Hola").getSecurityToken();

            // Aggiungi file al modello per preview
            var oFilesModel = oView.getModel("newEmployeeFiles");
            var aFiles = oFilesModel.getProperty("/files") || [];
            aFiles.push({
                fileName: oFile.name,
                mediaType: oFile.type,
                
                url: URL.createObjectURL(oFile)
            });
            oFilesModel.setProperty("/files", aFiles);
            console.log("📥 File aggiunto al modello preview:", aFiles);

            // Header CSRF
            oItem.addHeaderField(new sap.ui.core.Item({
                key: "x-csrf-token",
                text: sToken
            }));

            // Header slug
            oItem.addHeaderField(new sap.ui.core.Item({
                key: "slug",
                text: oData.sSapid + ";" + oData.sEmployeeId + ";" + oItem.getFileName()
            }));

            
        },

        onUploadCompleted: function(oEvent) {
            var oView = this.getView();
            var oFilesModel = oView.getModel("newEmployeeFiles");
            var oData = oView.getModel().getData();
            var oUploadSet = this.byId("uploadSet");

            console.log("✅ Upload completato:", oEvent.getParameter("status"));

            // Ricarica attachments reali dal backend
            var oOData = oView.getModel("Hola");
            oOData.read("/Attachments", {
                filters: [
                    new Filter("EmployeeId", "EQ", oData.sEmployeeId),
                    new Filter("SapId", "EQ", oData.sSapid)
                ],
                success: function(oDataBackend) {
                    console.log("📂 Attachments backend:", oDataBackend.results);
                    // Se vuoi sostituire il modello locale con quelli backend:
                    oFilesModel.setProperty("/files", oDataBackend.results);
                },
                error: function(err) {
                    console.error("❌ Errore lettura Attachments:", err);
                }
            });
        },
onRemoveUpload: function (oEvent) {
            oEvent.preventDefault();

            var oItem = oEvent.getParameter("item");
            var oContext = oItem.getBindingContext("newEmployeeFiles");
            var oUploadSet = this.byId("uploadSet");
            var oODataModel = this.getOwnerComponent().getModel("Hola");
            var oJSONModel = this.getView().getModel("newEmployeeFiles");
            var oBundle = this.getView().getModel("i18n").getResourceBundle();

            if (!oContext) {
                sap.m.MessageToast.show("BindingContext not found");
                return;
            }

            var sAttId = oContext.getProperty("AttId");
            var sEmployeeId = oContext.getProperty("EmployeeId");
            var sSapId = oContext.getProperty("SapId");

            if (!sAttId) {
                sap.m.MessageToast.show("Error");
                return;
            }

            var sUrl = "/Attachments(EmployeeId='" + sEmployeeId +
                "',SapId='" + sSapId +
                "',AttId='" + sAttId + "')";

            sap.m.MessageBox.confirm(
                oBundle.getText("DeleteSuccess"),
                {
                    title: oBundle.getText("eliminarFichero"),
                    actions: [
                        sap.m.MessageBox.Action.OK,
                        sap.m.MessageBox.Action.CANCEL
                    ],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (sAction) {
                        if (sAction !== sap.m.MessageBox.Action.OK) {
                            return;
                        }

                        oUploadSet.setBusyIndicatorDelay(0);
                        oUploadSet.setBusy(true);

                        oODataModel.remove(sUrl, {
                            success: function () {

                                var aAttachments = oJSONModel.getProperty("/files") || [];
                                var iIndex = aAttachments.findIndex(item => item.AttId === sAttId);
                                if (iIndex !== -1) {
                                    aAttachments.splice(iIndex, 1);
                                    oJSONModel.setProperty("/files", aAttachments);
                                }

                                oUploadSet.setBusy(false);
                                sap.m.MessageToast.show(
                                    oBundle.getText("DeleteSuccess"),
                                    oJSONModel.refresh(true)
                                );
                            },
                            error: function () {
                                oUploadSet.setBusy(false);
                                sap.m.MessageBox.error(
                                    oBundle.getText("DeleteError")
                                );
                                           
                            }
                        });
                    }
                }
            );
        },



    });
});




