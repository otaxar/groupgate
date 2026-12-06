import React, { Component } from 'react';
import { Card, Grid, Button, Icon, Modal, Popup } from 'semantic-ui-react';
import ModalAddRef from './modals/ModalAddRef';
import ModalDelete from './modals/ModalDelete';
import Ref from './Ref';
import axiosInstance from '../lib/axiosInstance';

class RefList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      refs: [],
    };
  }

  componentDidMount() {
    if (this.props.udId) {
      axiosInstance.get('/userdetails/' + this.props.udId + '/refsActive')
        .then((response) => {
          this.setState({ refs: response.data });
        })
        .catch((error) => console.log('Cannot get refs: ', error.response));
    }
  }

  addRef = (payload) => {
    axiosInstance.post('/userdetails/' + this.props.udId + '/refsActive', payload)
      .then((response) => {
        var newRefs = this.state.refs.concat(response.data);
        this.setState({ refs: newRefs });
      })
      .catch((error) => console.log('Cannot create ref: ', error.response));
  };

  deleteRef = (id) => {
    axiosInstance.delete('/userdetails/' + this.props.udId + '/refsActive/' + id)
      .then(() => {
        var newRefs = this.state.refs.filter(ref => ref.id !== id);
        this.setState({ refs: newRefs });
      })
      .catch((error) => console.log('Cannot delete ref: ', error.response));
  };

  editRef = (id, payload) => {
    // Map name to provider for update
    let updatePayload = { ...payload };
    if (updatePayload.name) {
      updatePayload.provider = updatePayload.name;
      delete updatePayload.name;
    }
    axiosInstance.put('/userdetails/' + this.props.udId + '/refsActive/' + id, updatePayload)
      .then((response) => {
        var newRefs = this.state.refs.map(ref => ref.id === id ? response.data : ref);
        this.setState({ refs: newRefs });
      })
      .catch((error) => console.log('Cannot update ref: ', error.response));
  };

  render() {
    return (
      <div>
        <Popup
          trigger={
            <Button id='add' basic color='blue' onClick={() => {}}> + Add Ref</Button>
          }
          content='Add a new reference'
          size='tiny'
        />
        <ModalAddRef
          udId={this.props.udId}
          add={this.addRef}
          editMode={false}
        />
        <div>
          {this.state.refs.map((ref) => (
            <Ref
              key={ref.id}
              index={ref.id}
              udId={this.props.udId}
              provider={ref.provider}
              descr={ref.descr}
              url={ref.url}
              delete={this.deleteRef}
              update={this.editRef}
              buttons={true}
            />
          ))}
        </div>
      </div>
    );
  }
}

export default RefList;