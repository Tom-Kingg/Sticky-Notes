import {useRef , useEffect , useState , useContext} from "react";
import DeleteButton from "./DeleteButton";
import { db } from "../appwrite/databases";
import Spinner from "../icons/Spinner";
import { NoteContext } from "../context/NoteContext" ;


import {setNewOffset , autoGrow , setZIndex , bodyParser } from "../utils";


const NoteCard = ({ note  }) =>{
	const [saving , setSaving] = useState(false);
	const keyUpTimer = useRef(null);

	const {	setSelectedNote } = useContext(NoteContext);

	const body  = bodyParser(note.body);
	const [position , setPosition]  = useState(JSON.parse(note.position));
	const colors  = bodyParser(note.colors);

	let mouseStartPos = { x : 0 , y : 0 } ; 

	const cardRef = useRef(null);

	const textAreaRef = useRef(null); 

	useEffect (() => {
		autoGrow(textAreaRef)
		setZIndex(cardRef.current);
	} , []);





	const mouseDown = (e) =>{
		if (e.target.className === "card-header") {


		// console.log("Mouse Down Triggered!");

		mouseStartPos.x = e.clientX ; 
		mouseStartPos.y = e.clientY ;
		
		document.addEventListener('mousemove' , mouseMove);	
		document.addEventListener('mouseup' , mouseUp);

		setZIndex(cardRef.current);
		setSelectedNote(note);
		};
	};

	const mouseMove = (e) =>{

		const mouseMoveDir = {
			x : mouseStartPos.x - e.clientX , 
			y : mouseStartPos.y - e.clientY ,
		};

		console.log("mouseMoveDir" , mouseMoveDir);

		mouseStartPos.x = e.clientX ;
		mouseStartPos.y = e.clientY ;


		const newPosition = setNewOffset(cardRef.current , mouseMoveDir); 
		// const newPosition = setNewOffset(cardRef.current , mouseMoveDir);


		setPosition(newPosition);

		

	};


	const mouseUp = () => {

		// console.log("Mouse Up : Saving") ; 

		document.removeEventListener("mousemove" , mouseMove);
		document.removeEventListener("mouseup" , mouseUp);

		const newPosition = setNewOffset(cardRef.current) ; 
		saveData('position' , newPosition	);
		// db.notes.update(note.$id , { 'position' : JSON.stringify(newPosition)}
		// 	);

		//here stringify converts javascript value to a json string . 
	};

	const saveData = async(key , value) => {
		const payload = {[key]:JSON.stringify(value)};

		try{
			await db.notes.update(note.$id , payload );
		}catch(error){
			console.error(error);
		}
		setSaving(false);
	};

	const handleKeyUp = async() =>{
		setSaving(true);

		if (keyUpTimer.current){
			clearTimeout(keyUpTimer.current);
		} 

		keyUpTimer.current = setTimeout(() => {
			saveData("body" , textAreaRef.current.value) ; 
		} , 2000 );
	};

	return (

 
		<div
			onKeyUp = {handleKeyUp}
			ref = {cardRef}
			className = "card"  
			style = {{backgroundColor:colors.colorBody , 
			left : `${position.x}px` , 
			top : `${position.y}px` , 
			}}>
			<div 
				onMouseDown = {mouseDown}
				className = "card-header" 
				style = {{backgroundColor: colors.colorHeader}}>
				<DeleteButton noteId = {note.$id}/>

				{
					saving && (
					<div className = "card-saving">
						<Spinner color = {colors.colorText}/>
						<span style ={{ color : colors.colorText}}>
							Saving...	
						</span>
					</div>
						)
				}

			</div>

			<div className = "card-body">
				<textarea

					ref = {textAreaRef} 
					style = {{color:colors.colorText}} 
					defaultValue = {body}

					onInput = {() => {
						autoGrow(textAreaRef);
					}}
					onFocus = {() => {
						setZIndex(cardRef.current);
						setSelectedNote(note);
					}}
				>
					
				</textarea>
			</div>
		</div>
		);
};


export default NoteCard;