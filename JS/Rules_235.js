

    var device_A1="wb-mdm3_15"        // A1   "Модуль димирования / подсветка"
    var device_A2="wb-mr6c_137"        // A2  Модуль реле   Свет
    var device_A4="wb-mr6c_155"        // A2  Модуль реле   Свет
    var device_A3="wb-mr6c_192"      // A8  "Модуль реле 
    


    //Отопление  
    var device_A7="wb-mr6c_109"      //  Модуль реле  Конвектор / ТП
    // 
    var device_A5="wb-mwac_11"        // A5 протечка 
    

    

    var DD_input_Holl="wb-gpio/EXT2_IN1";   // Датчик движения в коридоре 
    var DD_input_Br="wb-gpio/EXT2_IN3";   // Датчик движения в Ванной
    var DD_input_WC="wb-gpio/EXT2_IN2";   // Датчик движения в туалете

	var button_AllOut_holl="wb-gpio/EXT1_IN2"   //  Кнопка , я ушёл 
	var button_Light_Off="wb-gpio/EXT1_IN1"    //  Выключить весь свет .

  

var _rele_Entity1=device_A2+"/K1";       
var _rele_Entity2=device_A2+"/K2";       
var _rele_Entity3=device_A2+"/K3";      
var _rele_Entity4=device_A2+"/K4";      
var _rele_Entity5=device_A2+"/K5";      
var _rele_Entity6=device_A4+"/K1";      
var _rele_Entity7=device_A4+"/K2";       
var _rele_Entity8=device_A4+"/K3";      
var _rele_Entity9=device_A4+"/K4";       
var _rele_Entity10=device_A4+"/K5";      
var _rele_Entity11=device_A7+"/K6";      
var _rele_Entity12=device_A3+"/K1";      
var _rele_Entity13=device_A3+"/K2";       
var _rele_Entity14=device_A3+"/K3";      


var _Dim_Entity1=device_A1+"/K1";       
var _Dim_Entity2=device_A1+"/K2";      
  
        //  MWAC 
var _rele_Br_mwac=device_A5+"/K1"       
var _rele_WC_mwac=device_A5+"/K2"

var _Holl_Lite=_rele_Entity4
var _Holl_SubLite=_rele_Entity5
var _WC_Lite=_rele_Entity7
var _Br_Lite=_rele_Entity8
var _SubLite=_rele_Entity14



var sensor_Office="wb-w1/28-0000108eefc2";
var sensor_Kt="wb-w1/28-000010c7b0b0";
var sensor_Sleeping="wb-w1/28-000010c7f870";
var sensor_Living="wb-w1/28-0000010c77aa9";

var sensor_Br="wb-w1/28-00000e7de20b";
var sensor_WC="wb-w1/28-00000e7e7eb6";

  

var Set_NO=Boolean(true);
var Set_NC= Boolean(false); 
 

///////////////////////////////////////////////////////////////////////////////////////////////////////////
///
/// CODE
///
////////////////////////////////////////////////////////////////////////////////////////////////////////

defineVirtualDevice("ALL_OUT",  {
 
  title: "Сценарии",
 	cells: {
      switch:  {
        title: "Сценарий всё ушли",
        type : "switch",
          value : true,
        },
      } //cells 
});    //      Room


defineVirtualDevice("All_Lite_Off",  {
 
  title: "Сценарии",
 	cells: {
         switch:  {
        title: "Выключить всё",
        type : "switch",
          value : true,
        },
      } //cells 
});    //      Room





defineVirtualDevice("Valve", {
  title: "Запорные краны ",	
  cells: {
    switch: {
     	title: "Краны  Вкл/Выкл ",
      type: "switch",
			value: false
    	},
  }
});

defineRule({    // 
  whenChanged: ["Valve/switch"], // правило сработает, когда значение параметра изменится на истинное 
   then: function (newValue, devName, cellName) {
    
     if (devName=="Valve"){
       dev[_rele_Br_mwac] =  newValue;
       dev[_rele_WC_mwac] =  newValue;
        }	
  
     }  
 });



defineRule({    // 
  whenChanged: [_rele_WC_mwac], // правило сработает, когда значение параметра изменится на истинное 
   then: function (newValue, devName, cellName) {
    
     if (newValue){
    dev[_rele_Br_mwac]=dev[_rele_WC_mwac]
   
        dev["Valve/switch"] = dev[_rele_WC_mwac]
       } 
     }  
 });


defineRule({    // 
  whenChanged: [_rele_Br_mwac], // правило сработает, когда значение параметра изменится на истинное 
   then: function (newValue, devName, cellName) {
     
     if (newValue){
    dev[_rele_WC_mwac]=dev[_rele_Br_mwac]
   
        dev["Valve/switch"] = dev[_rele_Br_mwac]
       } 
     
     }  
 });



///////////////////////////////////////////////////////////////////////////////////
//
//
//  Функция для управления климатом .
//
//////////////////////////////////////////////////////////////////////////////////

function Hot_on_off(VirtDevName,ReleName,SensorName,Logic){
var _fh_frequency=100000;   // частота в мс.
var _fh_delta=1;         // Delta
var timer_id="Tm_"+VirtDevName;
var _fh_set = "fh_"+VirtDevName+"/Ust";      //   Уставка
var _fh_ON_OFF="fh_"+VirtDevName+"/switch";   //   Включение / Выключение 
var _fh_HF_UP="fh_"+VirtDevName+"/up";
var _fh_HF_DN="fh_"+VirtDevName+"/dn";

timer_id=null;
       log ("Создаём модуль тёплых полов в {}, Реле-{}, Логика - {} ",VirtDevName,ReleName,Logic);
  dev[ReleName]=!Logic;
  

defineVirtualDevice("fh_"+VirtDevName,  {  
  
  title: "Отопление в "+VirtDevName,
 	cells: {
    
      switch: {
        title: "ON/OFF",
		   type: "switch",
		  value: false

        },// switch
      config: {
        title: "config",
		   type: "switch",
		  value: false

        },// switch
      Ust: {
        title: "Уставка температуры",
		type: "range",
	    value: 24,
        max: 32,
        min: 18

        },// range

    up: {
        title: "UP",
		   type: "switch",
		  value: false
        },// switch
      dn: {
        title: "DN",
		   type: "switch",
		  value: false
        },// switch
        }  // calls  
});    //      floor_VirtDevName


 defineRule({
    whenChanged: _fh_HF_UP,
   then: function (newValue, devName, cellName) {
  //      log ("Увеличиваем уставку  тёплых полов в {} , Температура  = {}, Уставка = {}  , timer_id_fh1 {} ",_fh_namber,dev[_fh_condition], dev[_fh_set], timer_id);
        if (dev[_fh_set] > 31 ) {
           dev[_fh_set]=32; 
             }
        else {
          dev[_fh_set]=dev[_fh_set]+1;
        }
      }
        });


  defineRule({
    whenChanged: _fh_HF_DN,
   then: function (newValue, devName, cellName) {
 //             log ("Увеличиваем уставку  тёплых полов в {} , Температура  = {}, Уставка = {}  , timer_id_fh1 {} ",_fh_namber,dev[_fh_condition], dev[_fh_set], timer_id_fh1 );
        if (dev[_fh_set] < 19 ) {
           dev[_fh_set]=18; 
          }
        else {
          dev[_fh_set]=dev[_fh_set]-1;
        }
   }   
   });
  

  defineRule({
    whenChanged: _fh_ON_OFF,
   then: function (newValue, devName, cellName) {
      if (newValue) {
        log ("Включаем модуль тёплых полов в {} , Температура  = {}, Уставка = {}  , timer_id={}, Логика {} ",VirtDevName,dev[SensorName], dev[_fh_set], timer_id,Logic);
        
       timer_id= setInterval(function () {
        log("Проверка температуры тёплого пола в  {},  Температура = {}, Уставка = {} , timer_id = {}, Логика = {}", VirtDevName , dev[SensorName],dev[_fh_set] , timer_id,Logic);
           if  (dev[SensorName ] > dev[_fh_set]+_fh_delta) {
           log("Температура в {} выше уставки, выключаем реле ", VirtDevName);
            dev[ReleName]=!Logic;
            
            
             return;
            }
          if  ( dev[SensorName ] < dev[_fh_set]-_fh_delta) {
            log("Температура в {} ниже уставки, включаем реле timer_id_fh1 {} ", VirtDevName,timer_id);
              dev[ReleName]=(Logic);
                          return;
              }
        },_fh_frequency);

        return;
      }
 
      log ("Выключаем модуль тёплых полов в  {} , timer_id_fh1 {} , Логика ={}   ", VirtDevName, timer_id,Logic );
         
         dev[ReleName]=!Logic;
         
          clearTimeout (timer_id);
     }
   });
}

///////////////////////////////////////////////////////////////////////////////////
//
//
//  Функция для обработки клавишь вкючения света.
//
//////////////////////////////////////////////////////////////////////////////////


//
function keyPress(VirtDevName,ReleName){
defineVirtualDevice(VirtDevName, {
  //title: "Комната , Тип Основной свет , Подсвета , Люстра , Бра ",	
  cells: {
    switch: {
          type: "switch",
			value: false
    	},
  }
});

defineRule({    // 
  whenChanged: [VirtDevName+"/switch",ReleName], 
   then: function (newValue, devName, cellName) {
      if (newValue){
        //log ("включение признака СВЕТ ВКЛЮЧЁН AllLite={}", dev[AllLite]);
        dev["All_Lite_Off/switch"] = true
      
        }
     if (devName==VirtDevName){
       dev[ReleName] =  newValue;
      log("Log"+VirtDevName+"- devName= {} ,cellName= {} =, Value=  {} , ReleStat  {} ",devName,cellName,newValue,ReleName);
      
      }	
     else 
     {
      dev[VirtDevName+"/switch"] = dev[ReleName];
      log("Log "+ReleName+" devName= {} ,cellName= {} =, Value=  {} ",devName,cellName,newValue); 
     } 
     }  
 });
}

//  Создание процедур по обработке клавишь включения/выключения  света  



keyPress("Dim_Entity1",_Dim_Entity1);
keyPress("Dim_Entity2",_Dim_Entity2);

keyPress("Entity1",_rele_Entity1);
keyPress("Entity2",_rele_Entity2);
keyPress("Entity3",_rele_Entity3);
keyPress("Entity4",_rele_Entity4);
keyPress("Entity5",_rele_Entity5);
keyPress("Entity6",_rele_Entity6);
keyPress("Entity7",_rele_Entity7);
keyPress("Entity8",_rele_Entity8);
keyPress("Entity9",_rele_Entity9);
keyPress("Entity10",_rele_Entity10);
keyPress("Entity11",_rele_Entity11);
keyPress("Entity12",_rele_Entity12);
keyPress("Entity13",_rele_Entity12);
keyPress("Entity14",_rele_Entity12);


 
//  Создание процедур по управоением конвекторами и тёплым полам . 

Hot_on_off("Sleeping",device_A7+"/K1",sensor_Office,Set_NC)
Hot_on_off("Guest",device_A7+"/K2",sensor_Kt,Set_NC)
Hot_on_off("Living",device_A7+"/K3",sensor_Living,Set_NC)
//Hot_on_off("Office",device_A7+"/K4",sensor_Sleeping,Set_NC)

Hot_on_off("Br",device_A7+"/K4",sensor_Br,Set_NO)
Hot_on_off("WC",device_A7+"/K5",sensor_WC,Set_NO)

 



///
defineRule({  //   Сценарий "Я пришёл"
   whenChanged:  [DD_input_Holl], // 
  then: function (newValue, devName, cellName) {
      log("Log1 - devName= {} ,cellName= {} =, Value=  {}  ",devName,cellName,newValue); 

    
          if ((newValue) && dev["ALL_OUT/switch" ]  ) {
      
            log("Log1 - devName= {} ,cellName= {} =, Value=  {}  ",devName,cellName,newValue); 
            dev["ALL_OUT/switch"] = false;   // Отключаем сценарний я ушёл
            dev[_Holl_Lite]= true;   //ХОЛЛ
            dev[_SubLite]= true;   //Подсветка 
            dev[_Holl_SubLite]= true;   //ХОЛЛ
            
           
          }
     
    }
});


  defineRule({  //   Ванная  
  whenChanged: [DD_input_Br], // правило сработает, когда значение параметра изменится на истинное 
  then: function (newValue, devName, cellName) {
    
    if  ( newValue )  {
    log("Log1 - devName= {} ,cellName= {} =, Value=  {}  ",devName,cellName,newValue);
      dev[_Br_Lite]= true; 
      dev["All_Lite_Off/switch"] = true;
      }
   }
});



defineRule({  //  WC 
  whenChanged: [DD_input_WC], // правило сработает, когда значение параметра изменится на истинное 
  then: function (newValue, devName, cellName) {
    
    if  ( newValue )  {
    log("Log1 - devName= {} ,cellName= {} =, Value=  {}  ",devName,cellName,newValue);
      dev[_WC_Lite]= true; 
      dev["All_Lite_Off/switch"] = true;
      }
   }
});


  defineRule({  //     Отключение всего света 
  whenChanged: [button_Light_Off,"All_Lite_Off/switch"], 
  then: function (newValue, devName, cellName) {

        if  (!newValue )  {

          log("Отключить весь свет !")
          
       dev[_rele_Entity1]=false;
       dev[_rele_Entity2]=false;
       dev[_rele_Entity3]=false;
       dev[_rele_Entity4]=false;
       dev[_rele_Entity5]=false;
       dev[_rele_Entity6]=false;
       dev[_rele_Entity7]=false;
       dev[_rele_Entity8]=false;
       dev[_rele_Entity9]=false;
       dev[_rele_Entity10]=false;
       dev[_rele_Entity11]=false;
       dev[_rele_Entity12]=false;
     dev[_rele_Entity13]=false;
       dev[_rele_Entity14]=false;
          
      dev[_Dim_Entity1]=false;
      dev[_Dim_Entity2]=false;
 

          
        }
   
     }
});

defineRule({  //     Включение сценария все ушли .
  whenChanged: [button_AllOut_holl,"ALL_OUT/switch"], 
  then: function (newValue, devName, cellName) {
  log("Log ALL_OUT - devName= {} ,cellName= {} =, Value=  {}  ",devName,cellName,newValue); 

        if  ( newValue )  {
       dev["All_Lite_Off/switch"] = false;
        } 
     }
});


//



