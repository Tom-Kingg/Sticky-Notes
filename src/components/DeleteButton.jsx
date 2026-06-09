import {React , useContext} from 'react';
import Trash from "../icons/Trash";
import {db} from "../appwrite/databases";
import {NoteContext} from "../context/NoteContext";

const DeleteButton = ({ noteId } ) => {

	const { setNotes } = useContext(NoteContext) ;

	const handleDelete = (e) =>{
		db.notes.delete(noteId);
		// console.log("Delete Clicked");

		setNotes((prevState) =>
			prevState.filter((note) => note.$id !== noteId)
			);
	};


	return (
		<div onClick = {handleDelete}>
			<Trash/>
		</div>
	)
}

export default DeleteButton;
