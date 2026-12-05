import React from 'react';
import { Card, Image, Button, Icon, Modal } from 'semantic-ui-react';
import ModalDelete from './modals/ModalDelete';
import ModalAddCourse from './modals/ModalAddCourse';
import acad_img from '../assets/academia.png';

const Course = (props) => {
  // Determine if we should show edit/delete buttons
  const showButtons = props.buttons === true;
  
  return (
    <Card>
      <Card.Content>
        <Image src={acad_img} size='mini' floated='left' />
        
        {showButtons ? (
          <div style={{float: 'right'}}>
            <ModalAddCourse
              udId={props.udId}
              index={props.index}
              name={props.name}
              descr={props.descr}
              url={props.url}
              git={props.git}
              update={props.update}
              editMode={true}
            />
            <ModalDelete
              index={props.index}
              size={'mini'}
              subject={'course'}
              icon={acad_img}
              name={props.name}
              label1={'Description: '}
              item1={props.descr}
              item2={props.url}
              recordId={props.recordId}
              delete={props.delete}
            />
          </div>
        ) : (
          <div></div>
        )}
        
        <Card.Header>
          {props.name}
        </Card.Header>
        {props.descr && <p>{props.descr}</p>}
        {props.url && <p><a target='_blank' href={' ' + props.url}>{props.url} </a></p>}
        {props.git && <p><a target='_blank' href={' ' + props.git}>{props.git} </a></p>}
      </Card.Content>
    </Card>
  );
};

export default Course;
